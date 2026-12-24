package com.nexora.order;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserIdOrderByIdDesc(Long userId);
    Optional<Order> findByIdAndUserId(Long id, Long userId);
    List<Order> findAllByOrderByIdDesc();
    Optional<Order> findByRazorpayOrderId(String razorpayOrderId);
    List<Order> findByStatusAndPaymentMethodAndPaymentStatusAndCreatedAtBefore(
            Order.Status status, Order.PaymentMethod method, Order.PaymentStatus paymentStatus, java.time.Instant before);
}
