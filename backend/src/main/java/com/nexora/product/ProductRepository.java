package com.nexora.product;

import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.*;

public interface ProductRepository extends JpaRepository<Product, Long> {

    @Query("""
            select p from Product p
            where p.active = true
              and (:category = '' or p.category = :category)
              and (:q = '' or lower(p.name) like lower(concat('%', :q, '%'))
                           or lower(p.description) like lower(concat('%', :q, '%')))
            """)
    Page<Product> search(@Param("q") String q, @Param("category") String category, Pageable pageable);

    Optional<Product> findBySlugAndActiveTrue(String slug);

    boolean existsBySlug(String slug);

    @Query("select distinct p.category from Product p where p.active = true order by p.category")
    List<String> categories();

    /** Returns 0 when there is not enough stock, so two buyers cannot take the same unit. */
    @Modifying
    @Query("update Product p set p.stock = p.stock - :qty where p.id = :id and p.active = true and p.stock >= :qty")
    int reserve(@Param("id") Long id, @Param("qty") int qty);

    @Modifying
    @Query("update Product p set p.stock = p.stock + :qty where p.id = :id")
    void restock(@Param("id") Long id, @Param("qty") int qty);
}
