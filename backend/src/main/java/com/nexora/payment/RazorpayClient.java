package com.nexora.payment;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.net.http.HttpClient;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.*;

@Component
public class RazorpayClient {
    private final String keyId;
    private final String keySecret;
    private final String webhookSecret;
    private final RestClient http;

    RazorpayClient(@Value("${nexora.razorpay.key-id}") String keyId,
                   @Value("${nexora.razorpay.key-secret}") String keySecret,
                   @Value("${nexora.razorpay.webhook-secret}") String webhookSecret) {
        this.keyId = keyId.trim();
        this.keySecret = keySecret.trim();
        this.webhookSecret = webhookSecret.trim();
        var factory = new JdkClientHttpRequestFactory(
                HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build());
        factory.setReadTimeout(Duration.ofSeconds(10));
        this.http = RestClient.builder()
                .requestFactory(factory)
                .baseUrl("https://api.razorpay.com/v1")
                .defaultHeaders(h -> h.setBasicAuth(this.keyId, this.keySecret))
                .build();
    }

    public boolean enabled() { return !keyId.isEmpty() && !keySecret.isEmpty(); }

    /** The key id is public: the browser needs it to open Checkout. The secret never leaves the server. */
    public String keyId() { return keyId; }

    public String createOrder(BigDecimal rupees, String receipt) {
        var body = Map.of("amount", rupees.movePointRight(2).longValueExact(), "currency", "INR", "receipt", receipt);
        try {
            var res = http.post().uri("/orders").body(body).retrieve().body(Map.class);
            return (String) Objects.requireNonNull(res).get("id");
        } catch (RestClientException e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "The payment service did not respond. Try again, or choose cash on delivery.", e);
        }
    }

    /** Payment id of a captured payment for this order, if there is one. */
    public Optional<String> capturedPayment(String razorpayOrderId) {
        var res = http.get().uri("/orders/{id}/payments", razorpayOrderId).retrieve().body(Map.class);
        var items = (List<?>) Objects.requireNonNull(res).get("items");
        return items.stream()
                .map(i -> (Map<?, ?>) i)
                .filter(p -> "captured".equals(p.get("status")))
                .map(p -> (String) p.get("id"))
                .findFirst();
    }

    public boolean validPayment(String razorpayOrderId, String paymentId, String signature) {
        return enabled() && matches(razorpayOrderId + "|" + paymentId, keySecret, signature);
    }

    public boolean validWebhook(String rawBody, String signature) {
        return !webhookSecret.isEmpty() && signature != null && matches(rawBody, webhookSecret, signature);
    }

    static String sign(String message, String secret) {
        try {
            var mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return HexFormat.of().formatHex(mac.doFinal(message.getBytes(StandardCharsets.UTF_8)));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }

    private static boolean matches(String message, String secret, String signature) {
        return MessageDigest.isEqual(sign(message, secret).getBytes(StandardCharsets.UTF_8),
                signature.getBytes(StandardCharsets.UTF_8));
    }
}
