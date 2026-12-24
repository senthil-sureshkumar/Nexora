package com.nexora.order;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api")
public class OrderController {

    record Line(@NotNull Long productId, @Min(1) @Max(100) int quantity) {}
    record PlaceOrderRequest(@NotEmpty @Size(max = 50) List<@Valid @NotNull Line> items,
                             @NotNull @Valid ShippingAddress address,
                             Order.PaymentMethod paymentMethod) {}
    record PaymentProof(@NotBlank @Size(max = 100) String razorpayPaymentId,
                        @NotBlank @Size(max = 200) String razorpaySignature) {}
    record StatusRequest(@NotNull Order.Status status) {}

    private final OrderService service;

    OrderController(OrderService service) { this.service = service; }

    @PostMapping("/orders")
    @ResponseStatus(HttpStatus.CREATED)
    OrderView place(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody PlaceOrderRequest req) {
        return service.place(userId(jwt), req.items(), req.address(),
                req.paymentMethod() == null ? Order.PaymentMethod.COD : req.paymentMethod());
    }

    @GetMapping("/orders")
    List<OrderView> mine(@AuthenticationPrincipal Jwt jwt) { return service.forUser(userId(jwt)); }

    @GetMapping("/orders/{id}")
    OrderView one(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) { return service.one(id, userId(jwt)); }

    @PostMapping("/orders/{id}/payment/verify")
    OrderView verify(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id, @Valid @RequestBody PaymentProof proof) {
        return service.verifyPayment(id, userId(jwt), proof.razorpayPaymentId(), proof.razorpaySignature());
    }

    @PostMapping("/orders/{id}/cancel")
    OrderView cancel(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        return service.cancelOwn(id, userId(jwt));
    }

    @GetMapping("/admin/orders")
    List<OrderView> all() { return service.all(); }

    @PatchMapping("/admin/orders/{id}/status")
    OrderView status(@PathVariable Long id, @Valid @RequestBody StatusRequest req) {
        return service.changeStatus(id, req.status());
    }

    private static Long userId(Jwt jwt) { return Long.valueOf(jwt.getSubject()); }
}
