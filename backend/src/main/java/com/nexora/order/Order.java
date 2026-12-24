package com.nexora.order;

import com.nexora.auth.User;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
public class Order {
    public enum Status {
        PLACED, SHIPPED, DELIVERED, CANCELLED;

        boolean canBecome(Status next) {
            return switch (this) {
                case PLACED -> next == SHIPPED || next == CANCELLED;
                case SHIPPED -> next == DELIVERED;
                case DELIVERED, CANCELLED -> false;
            };
        }
    }

    public enum PaymentMethod { COD, ONLINE }

    public enum PaymentStatus { DUE, PAID, REFUND_DUE }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Version
    private long version;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private User user;
    @Enumerated(EnumType.STRING) @Column(nullable = false)
    private Status status = Status.PLACED;
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal total = BigDecimal.ZERO;
    @Enumerated(EnumType.STRING) @Column(nullable = false)
    private PaymentMethod paymentMethod = PaymentMethod.COD;
    @Enumerated(EnumType.STRING) @Column(nullable = false)
    private PaymentStatus paymentStatus = PaymentStatus.DUE;
    @Column(unique = true)
    private String razorpayOrderId;
    private String razorpayPaymentId;
    @Embedded
    private ShippingAddress address;
    @Column(nullable = false)
    private Instant createdAt = Instant.now();
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL)
    private List<OrderItem> items = new ArrayList<>();

    protected Order() {}

    public Order(User user, ShippingAddress address, PaymentMethod paymentMethod) {
        this.paymentMethod = paymentMethod;
        this.user = user;
        this.address = address;
    }

    void add(Long productId, String name, BigDecimal unitPrice, int quantity) {
        items.add(new OrderItem(this, productId, name, unitPrice, quantity));
        total = total.add(unitPrice.multiply(BigDecimal.valueOf(quantity)));
    }

    void setStatus(Status next) {
        this.status = next;
        if (next == Status.DELIVERED && paymentMethod == PaymentMethod.COD) paymentStatus = PaymentStatus.PAID;
        if (next == Status.CANCELLED && paymentStatus == PaymentStatus.PAID) paymentStatus = PaymentStatus.REFUND_DUE;
    }

    void awaitPayment(String razorpayOrderId) { this.razorpayOrderId = razorpayOrderId; }

    /** Safe to call twice. Money arriving for a cancelled order has to be refunded. */
    void markPaid(String paymentId) {
        if (paymentStatus != PaymentStatus.DUE) return;
        razorpayPaymentId = paymentId;
        paymentStatus = status == Status.CANCELLED ? PaymentStatus.REFUND_DUE : PaymentStatus.PAID;
    }

    boolean awaitingOnlinePayment() {
        return paymentMethod == PaymentMethod.ONLINE && paymentStatus == PaymentStatus.DUE;
    }

    public PaymentMethod getPaymentMethod() { return paymentMethod; }
    public PaymentStatus getPaymentStatus() { return paymentStatus; }
    public String getRazorpayOrderId() { return razorpayOrderId; }
    public String getRazorpayPaymentId() { return razorpayPaymentId; }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public Status getStatus() { return status; }
    public BigDecimal getTotal() { return total; }
    public ShippingAddress getAddress() { return address; }
    public Instant getCreatedAt() { return createdAt; }
    public List<OrderItem> getItems() { return items; }
}
