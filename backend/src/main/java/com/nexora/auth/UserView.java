package com.nexora.auth;

import java.util.List;

record UserView(Long id, String name, String email, String role, List<String> permissions) {
    static UserView of(User u) {
        return new UserView(u.getId(), u.getName(), u.getEmail(), u.getRole().name(),
                u.getRole().permissions().stream().map(Enum::name).toList());
    }
}
