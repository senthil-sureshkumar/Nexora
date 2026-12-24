package com.nexora.config;

import com.nexora.auth.User;
import com.nexora.auth.UserRepository;
import com.nexora.product.Product;
import com.nexora.product.ProductRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.math.BigDecimal;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seed(UserRepository users, ProductRepository products, PasswordEncoder passwords,
                           @Value("${nexora.admin.email}") String email,
                           @Value("${nexora.admin.password}") String password,
                           @Value("${nexora.staff.email}") String staffEmail,
                           @Value("${nexora.staff.password}") String staffPassword) {
        return args -> {
            if (!users.existsByEmail(email)) {
                users.save(new User("Admin", email, passwords.encode(password), User.Role.ADMIN));
            }
            if (!users.existsByEmail(staffEmail)) {
                users.save(new User("Staff", staffEmail, passwords.encode(staffPassword), User.Role.STAFF));
            }
            if (products.count() > 0) return;
            add(products, "wireless-headphones", "Wireless Headphones", "Electronics", "2499", 25,
                    "Over-ear Bluetooth headphones with a 30-hour battery.");
            add(products, "mechanical-keyboard", "Mechanical Keyboard", "Electronics", "3299", 15,
                    "Compact keyboard with tactile switches and white backlight.");
            add(products, "smart-watch", "Smart Watch", "Electronics", "4999", 10,
                    "Tracks steps, heart rate and sleep. Water resistant.");
            add(products, "cotton-t-shirt", "Cotton T-Shirt", "Clothing", "499", 100,
                    "Soft, pre-shrunk cotton in a regular fit.");
            add(products, "denim-jacket", "Denim Jacket", "Clothing", "1899", 20,
                    "Classic mid-wash jacket with two chest pockets.");
            add(products, "running-shoes", "Running Shoes", "Footwear", "2799", 30,
                    "Lightweight mesh upper with a cushioned sole.");
            add(products, "steel-water-bottle", "Steel Water Bottle", "Home", "699", 60,
                    "Insulated one-litre bottle that keeps drinks cold.");
            add(products, "desk-lamp", "Desk Lamp", "Home", "1199", 0,
                    "Adjustable LED lamp with three brightness levels.");
        };
    }

    private static void add(ProductRepository repo, String slug, String name, String category,
                            String price, int stock, String description) {
        var p = new Product(slug);
        p.update(name, description, category, new BigDecimal(price), stock, null, true);
        repo.save(p);
    }
}
