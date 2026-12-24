package com.nexora.product;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;

@RestController
@RequestMapping("/api/admin/products")
public class AdminProductController {

    record ProductRequest(@NotBlank @Size(max = 200) String name,
                          @NotBlank @Size(max = 2000) String description,
                          @NotBlank @Size(max = 100) String category,
                          @NotNull @DecimalMin("0.01") @Digits(integer = 10, fraction = 2) BigDecimal price,
                          @Min(0) int stock,
                          @Size(max = 1000) @Pattern(regexp = "^$|^https?://.+", message = "must be an http(s) URL") String imageUrl,
                          Boolean active) {}

    private final ProductRepository products;

    AdminProductController(ProductRepository products) { this.products = products; }

    @GetMapping
    List<Product> all() { return products.findAll(Sort.by("name")); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Product create(@Valid @RequestBody ProductRequest req) {
        var product = new Product(uniqueSlug(req.name()));
        apply(product, req);
        return products.save(product);
    }

    @PutMapping("/{id}")
    @Transactional
    public Product update(@PathVariable Long id, @Valid @RequestBody ProductRequest req) {
        var product = find(id);
        apply(product, req);
        return product;
    }

    record StockRequest(@NotNull @Min(0) @Max(1_000_000) Integer stock) {}

    @PatchMapping("/{id}/stock")
    @Transactional
    public Product stock(@PathVariable Long id, @Valid @RequestBody StockRequest req) {
        var product = find(id);
        product.setStock(req.stock());
        return product;
    }

    /** Hides the product instead of deleting it, so past orders keep their reference. */
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void delete(@PathVariable Long id) { find(id).deactivate(); }

    private Product find(Long id) {
        return products.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
    }

    private void apply(Product p, ProductRequest r) {
        p.update(r.name().trim(), r.description().trim(), r.category().trim(), r.price(), r.stock(),
                r.imageUrl(), r.active() == null || r.active());
    }

    private String uniqueSlug(String name) {
        String base = name.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
        if (base.isEmpty()) base = "product";
        String slug = base;
        for (int i = 2; products.existsBySlug(slug); i++) slug = base + "-" + i;
        return slug;
    }
}
