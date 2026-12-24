package com.nexora.product;

import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api")
public class ProductController {

    record ProductPage(List<Product> items, int page, int totalPages, long total) {}

    private final ProductRepository products;

    ProductController(ProductRepository products) { this.products = products; }

    @GetMapping("/products")
    ProductPage list(@RequestParam(defaultValue = "") String q,
                     @RequestParam(defaultValue = "") String category,
                     @RequestParam(defaultValue = "name") String sort,
                     @RequestParam(defaultValue = "0") int page,
                     @RequestParam(defaultValue = "12") int size) {
        // Only these orders are allowed; anything else falls back to name.
        var order = switch (sort) {
            case "price_asc" -> Sort.by("price").ascending();
            case "price_desc" -> Sort.by("price").descending();
            case "newest" -> Sort.by("id").descending();
            default -> Sort.by("name");
        };
        var pageable = PageRequest.of(Math.max(page, 0), Math.clamp(size, 1, 100), order.and(Sort.by("id")));
        var result = products.search(q.trim(), category, pageable);
        return new ProductPage(result.getContent(), result.getNumber(), result.getTotalPages(), result.getTotalElements());
    }

    @GetMapping("/products/{slug}")
    Product get(@PathVariable String slug) {
        return products.findBySlugAndActiveTrue(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
    }

    @GetMapping("/categories")
    List<String> categories() { return products.categories(); }
}
