package com.nexora.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
public class AdminUserController {

    record RoleRequest(@NotNull User.Role role) {}

    private final UserRepository users;

    AdminUserController(UserRepository users) { this.users = users; }

    @GetMapping
    List<UserView> all() {
        return users.findAll(Sort.by("email")).stream().map(UserView::of).toList();
    }

    /** Admins cannot change their own role, so the store can never be left without an admin. */
    @PatchMapping("/{id}/role")
    @Transactional
    public UserView changeRole(@PathVariable Long id, @Valid @RequestBody RoleRequest req,
                               @AuthenticationPrincipal Jwt jwt) {
        if (id.toString().equals(jwt.getSubject())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You cannot change your own role");
        }
        var user = users.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        user.changeRole(req.role());
        return UserView.of(user);
    }
}
