package com.nexora.order;

import com.nexora.auth.UserRepository;
import com.nexora.payment.RazorpayClient;
import com.nexora.product.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.util.TreeMap;

@Service
@Transactional
public class OrderService {
    private final OrderRepository orders;
    private final ProductRepository products;
    private final UserRepository users;

    private final RazorpayClient razorpay;

    OrderService(OrderRepository orders, ProductRepository products, UserRepository users, RazorpayClient razorpay) {
        this.razorpay = razorpay;
        this.orders = orders;
        this.products = products;
        this.users = users;
    }

    /** Prices come from the database, never from the client. Any failure rolls the whole order back. */
    OrderView place(Long userId, List<OrderController.Line> lines, ShippingAddress address, Order.PaymentMethod method) {
        if (method == Order.PaymentMethod.ONLINE && !razorpay.enabled()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Online payment is not set up. Choose cash on delivery.");
        }
        var user = users.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        var quantities = new TreeMap<Long, Integer>();
        lines.forEach(l -> quantities.merge(l.productId(), l.quantity(), Integer::sum));

        var order = new Order(user, address, method);
        quantities.forEach((productId, quantity) -> {
            var product = products.findById(productId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown product " + productId));
            if (products.reserve(productId, quantity) == 0) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Not enough stock for " + product.getName());
            }
            order.add(productId, product.getName(), product.getPrice(), quantity);
        });
        orders.save(order);
        if (method == Order.PaymentMethod.ONLINE) {
            // A gateway failure throws here and rolls back the order and the stock reservation.
            order.awaitPayment(razorpay.createOrder(order.getTotal(), "nexora-" + order.getId()));
        }
        return OrderView.of(order);
    }

    OrderView verifyPayment(Long id, Long userId, String paymentId, String signature) {
        var order = orders.findByIdAndUserId(id, userId).orElseThrow(OrderService::notFound);
        // The Razorpay order id comes from our database, never from the browser.
        if (order.getRazorpayOrderId() == null
                || !razorpay.validPayment(order.getRazorpayOrderId(), paymentId, signature)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The payment could not be verified");
        }
        order.markPaid(paymentId);
        return OrderView.of(order);
    }

    void paidByWebhook(String razorpayOrderId, String paymentId) {
        orders.findByRazorpayOrderId(razorpayOrderId).ifPresent(o -> o.markPaid(paymentId));
    }

    OrderView cancelOwn(Long id, Long userId) {
        var order = orders.findByIdAndUserId(id, userId).orElseThrow(OrderService::notFound);
        if (order.getStatus() != Order.Status.PLACED || order.getPaymentStatus() != Order.PaymentStatus.DUE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This order can no longer be cancelled online");
        }
        cancel(order);
        return OrderView.of(order);
    }

    @Transactional(readOnly = true)
    List<Long> unpaidSince(java.time.Instant before) {
        return orders.findByStatusAndPaymentMethodAndPaymentStatusAndCreatedAtBefore(Order.Status.PLACED,
                Order.PaymentMethod.ONLINE, Order.PaymentStatus.DUE, before).stream().map(Order::getId).toList();
    }

    /** Asks Razorpay first, so a paid order whose confirmation was lost is not cancelled. */
    void expire(Long id) {
        var order = orders.findById(id).orElseThrow(OrderService::notFound);
        if (order.getStatus() != Order.Status.PLACED || !order.awaitingOnlinePayment()) return;
        razorpay.capturedPayment(order.getRazorpayOrderId())
                .ifPresentOrElse(order::markPaid, () -> cancel(order));
    }

    private void cancel(Order order) {
        order.setStatus(Order.Status.CANCELLED);
        order.getItems().forEach(i -> products.restock(i.getProductId(), i.getQuantity()));
    }

    @Transactional(readOnly = true)
    List<OrderView> forUser(Long userId) {
        return orders.findByUserIdOrderByIdDesc(userId).stream().map(OrderView::of).toList();
    }

    @Transactional(readOnly = true)
    OrderView one(Long id, Long userId) {
        return orders.findByIdAndUserId(id, userId).map(OrderView::of).orElseThrow(OrderService::notFound);
    }

    @Transactional(readOnly = true)
    List<OrderView> all() {
        return orders.findAllByOrderByIdDesc().stream().map(OrderView::of).toList();
    }

    OrderView changeStatus(Long id, Order.Status next) {
        var order = orders.findById(id).orElseThrow(OrderService::notFound);
        if (!order.getStatus().canBecome(next)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "An order that is " + order.getStatus() + " cannot become " + next);
        }
        if (next != Order.Status.CANCELLED && order.awaitingOnlinePayment()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This order has not been paid yet");
        }
        if (next == Order.Status.CANCELLED) {
            cancel(order);
        } else {
            order.setStatus(next);
        }
        return OrderView.of(order);
    }

    private static ResponseStatusException notFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found");
    }
}
