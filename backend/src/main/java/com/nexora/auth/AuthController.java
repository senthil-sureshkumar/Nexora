package com.nexora.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Locale;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    record RegisterRequest(@NotBlank @Size(max = 100) String name,
                           @NotBlank @Email @Size(max = 200) String email,
                           @NotBlank @Size(min = 8, max = 72) String password) {}
    record LoginRequest(@NotBlank String email, @NotBlank String password) {}
    record PasswordRequest(@NotBlank String currentPassword,
                           @NotBlank @Size(min = 8, max = 72) String newPassword) {}
    record AuthResponse(String token, UserView user) {}

    private final UserRepository users;
    private final PasswordEncoder passwords;
    private final JwtEncoder encoder;
    private final long expiryHours;

    AuthController(UserRepository users, PasswordEncoder passwords, JwtEncoder encoder,
                   @Value("${nexora.jwt.expiry-hours}") long expiryHours) {
        this.users = users;
        this.passwords = passwords;
        this.encoder = encoder;
        this.expiryHours = expiryHours;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    AuthResponse register(@Valid @RequestBody RegisterRequest req) {
        String email = normalize(req.email());
        if (users.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "That email is already registered");
        }
        return respond(users.save(new User(req.name().trim(), email,
                passwords.encode(req.password()), User.Role.CUSTOMER)));
    }

    @PostMapping("/login")
    AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return users.findByEmail(normalize(req.email()))
                .filter(u -> passwords.matches(req.password(), u.getPasswordHash()))
                .map(this::respond)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Wrong email or password"));
    }

    @GetMapping("/me")
    UserView me(@AuthenticationPrincipal Jwt jwt) {
        return users.findById(Long.valueOf(jwt.getSubject())).map(UserView::of)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    @PutMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void changePassword(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody PasswordRequest req) {
        var user = users.findById(Long.valueOf(jwt.getSubject()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        // 400, not 401: the session is fine, only the typed password is wrong.
        if (!passwords.matches(req.currentPassword(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Your current password is wrong");
        }
        user.changePassword(passwords.encode(req.newPassword()));
        users.save(user);
    }

    private static String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private AuthResponse respond(User user) {
        var now = Instant.now();
        var claims = JwtClaimsSet.builder()
                .subject(user.getId().toString())
                .issuedAt(now)
                .expiresAt(now.plus(expiryHours, ChronoUnit.HOURS))
                .build();
        var token = encoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims));
        return new AuthResponse(token.getTokenValue(), UserView.of(user));
    }
}
