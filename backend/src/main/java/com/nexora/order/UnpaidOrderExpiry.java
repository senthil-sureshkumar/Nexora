package com.nexora.order;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import java.time.Duration;
import java.time.Instant;

/** Releases stock held by online orders that were never paid. */
@Component
class UnpaidOrderExpiry {
    private static final Logger log = LoggerFactory.getLogger(UnpaidOrderExpiry.class);
    private final OrderService orders;

    UnpaidOrderExpiry(OrderService orders) { this.orders = orders; }

    @Scheduled(fixedDelayString = "PT5M", initialDelayString = "PT5M")
    void run() {
        for (Long id : orders.unpaidSince(Instant.now().minus(Duration.ofMinutes(30)))) {
            try {
                orders.expire(id);
            } catch (RuntimeException e) {
                log.warn("Could not expire order {}, will retry: {}", id, e.getMessage());
            }
        }
    }
}
