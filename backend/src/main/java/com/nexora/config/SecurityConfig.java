package com.nexora.config;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import com.nexora.auth.Permission;
import com.nexora.auth.UserRepository;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import java.util.List;
import org.springframework.security.web.SecurityFilterChain;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;

@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        // Tokens travel in the Authorization header, not cookies, so CSRF protection is not needed.
        return http.csrf(c -> c.disable())
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(a -> a
                        .requestMatchers("/api/auth/register", "/api/auth/login", "/error").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/products/**", "/api/categories").permitAll()
                        .requestMatchers("/api/payments/config", "/api/payments/razorpay/webhook").permitAll()
                        .requestMatchers("/api/admin/users/**").hasAuthority(Permission.USERS_MANAGE.name())
                        .requestMatchers("/api/admin/orders/**", "/api/admin/summary").hasAuthority(Permission.ORDERS_MANAGE.name())
                        .requestMatchers(HttpMethod.GET, "/api/admin/products").hasAuthority(Permission.STOCK_MANAGE.name())
                        .requestMatchers(HttpMethod.PATCH, "/api/admin/products/*/stock").hasAuthority(Permission.STOCK_MANAGE.name())
                        .requestMatchers("/api/admin/**").hasAuthority(Permission.PRODUCTS_MANAGE.name())
                        .anyRequest().authenticated())
                .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))
                .build();
    }

    /** Permissions are read from the database on every request, so a role change applies at once. */
    @Bean
    JwtAuthenticationConverter jwtAuthenticationConverter(UserRepository users) {
        var converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(jwt -> users.findById(Long.valueOf(jwt.getSubject()))
                .map(u -> u.getRole().permissions().stream()
                        .<GrantedAuthority>map(p -> new SimpleGrantedAuthority(p.name()))
                        .toList())
                .orElseGet(List::of));
        return converter;
    }

    @Bean
    SecretKey jwtKey(@Value("${nexora.jwt.secret}") String secret) {
        byte[] bytes = secret.getBytes(StandardCharsets.UTF_8);
        if (bytes.length == 0) {
            bytes = new byte[32];
            new SecureRandom().nextBytes(bytes);
        } else if (bytes.length < 32) {
            throw new IllegalStateException("NEXORA_JWT_SECRET must be at least 32 characters");
        }
        return new SecretKeySpec(bytes, "HmacSHA256");
    }

    @Bean
    JwtEncoder jwtEncoder(SecretKey key) {
        return new NimbusJwtEncoder(new ImmutableSecret<>(key));
    }

    @Bean
    JwtDecoder jwtDecoder(SecretKey key) {
        return NimbusJwtDecoder.withSecretKey(key).macAlgorithm(MacAlgorithm.HS256).build();
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
