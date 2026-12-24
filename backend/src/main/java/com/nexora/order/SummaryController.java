package com.nexora.order;

import com.nexora.product.ProductRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;

@RestController
public class SummaryController {

    record Summary(long toShip, long awaitingPayment, long refundsDue, long lowStock, BigDecimal collected) {}

    private final OrderRepository orders;
    private final ProductRepository products;

    SummaryController(OrderRepository orders, ProductRepository products) {
        this.orders = orders;
        this.products = products;
    }

    @GetMapping("/api/admin/summary")
    @Transactional(readOnly = true)
    public Summary summary() {
        var all = orders.findAll();
        return new Summary(
                all.stream().filter(o -> o.getStatus() == Order.Status.PLACED && !o.awaitingOnlinePayment()).count(),
                all.stream().filter(o -> o.getStatus() == Order.Status.PLACED && o.awaitingOnlinePayment()).count(),
                all.stream().filter(o -> o.getPaymentStatus() == Order.PaymentStatus.REFUND_DUE).count(),
                products.findAll().stream().filter(p -> p.isActive() && p.getStock() <= 5).count(),
                all.stream().filter(o -> o.getPaymentStatus() == Order.PaymentStatus.PAID)
                        .map(Order::getTotal).reduce(BigDecimal.ZERO, BigDecimal::add));
    }
}
