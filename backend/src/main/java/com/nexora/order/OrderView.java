package com.nexora.order;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

record OrderView(Long id, String status, String paymentMethod, String paymentStatus, String razorpayOrderId,
                 BigDecimal total, Instant createdAt, String customerEmail,
                 ShippingAddress address, List<Item> items) {

    record Item(Long productId, String name, BigDecimal unitPrice, int quantity) {}

    static OrderView of(Order o) {
        return new OrderView(o.getId(), o.getStatus().name(), o.getPaymentMethod().name(),
                o.getPaymentStatus().name(), o.getRazorpayOrderId(), o.getTotal(), o.getCreatedAt(),
                o.getUser().getEmail(), o.getAddress(),
                o.getItems().stream()
                        .map(i -> new Item(i.getProductId(), i.getName(), i.getUnitPrice(), i.getQuantity()))
                        .toList());
    }
}
