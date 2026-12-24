package com.nexora.order;

import jakarta.persistence.Embeddable;
import jakarta.validation.constraints.*;

@Embeddable
public record ShippingAddress(
        @NotBlank @Size(max = 100) String fullName,
        @NotBlank @Size(max = 300) String street,
        @NotBlank @Size(max = 100) String city,
        @NotBlank @Size(max = 12) String postalCode,
        @NotBlank @Size(max = 20) String phone) {}
