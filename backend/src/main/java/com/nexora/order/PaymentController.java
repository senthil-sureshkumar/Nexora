package com.nexora.order;

import com.nexora.payment.RazorpayClient;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.json.JsonMapper;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    record Config(boolean enabled, String keyId) {}

    private final RazorpayClient razorpay;
    private final OrderService orders;
    private final JsonMapper json;

    PaymentController(RazorpayClient razorpay, OrderService orders, JsonMapper json) {
        this.razorpay = razorpay;
        this.orders = orders;
        this.json = json;
    }

    @GetMapping("/config")
    Config config() {
        return new Config(razorpay.enabled(), razorpay.enabled() ? razorpay.keyId() : "");
    }

    /** Razorpay signs the exact bytes it sends, so the body is checked before it is parsed. */
    @PostMapping("/razorpay/webhook")
    void webhook(@RequestBody String body,
                 @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature) {
        if (!razorpay.validWebhook(body, signature)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Bad signature");
        }
        var event = json.readTree(body);
        if (!"order.paid".equals(event.path("event").asString(""))) return;
        var payload = event.path("payload");
        orders.paidByWebhook(payload.path("order").path("entity").path("id").asString(""),
                payload.path("payment").path("entity").path("id").asString(""));
    }
}
