package com.nexora.auth;

import jakarta.persistence.*;
import java.util.EnumSet;
import java.util.Set;

@Entity
@Table(name = "users")
public class User {
    /** The one place that says what each role is allowed to do. */
    public enum Role {
        CUSTOMER(EnumSet.noneOf(Permission.class)),
        STAFF(EnumSet.of(Permission.ORDERS_MANAGE, Permission.STOCK_MANAGE)),
        ADMIN(EnumSet.allOf(Permission.class));

        private final Set<Permission> permissions;

        Role(Set<Permission> permissions) { this.permissions = permissions; }

        public Set<Permission> permissions() { return permissions; }
    }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String name;
    @Column(nullable = false, unique = true)
    private String email;
    @Column(nullable = false)
    private String passwordHash;
    @Enumerated(EnumType.STRING) @Column(nullable = false)
    private Role role;

    protected User() {}

    public User(String name, String email, String passwordHash, Role role) {
        this.name = name;
        this.email = email;
        this.passwordHash = passwordHash;
        this.role = role;
    }

    public void changeRole(Role role) { this.role = role; }

    public void changePassword(String passwordHash) { this.passwordHash = passwordHash; }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPasswordHash() { return passwordHash; }
    public Role getRole() { return role; }
}
