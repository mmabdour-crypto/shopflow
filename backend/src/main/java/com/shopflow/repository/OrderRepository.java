package com.shopflow.repository;

import com.shopflow.entity.Order;
import com.shopflow.entity.Order.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    Page<Order> findByCustomerIdOrderByDateCommandeDesc(Long customerId, Pageable pageable);

    Optional<Order> findByNumeroCommande(String numeroCommande);

    @Query("SELECT o FROM Order o JOIN o.lignes li JOIN li.product p WHERE p.seller.id = :sellerId ORDER BY o.dateCommande DESC")
    Page<Order> findBySellerIdOrderByDateDesc(@Param("sellerId") Long sellerId, Pageable pageable);

    @Query("SELECT DISTINCT o FROM Order o JOIN o.lignes li JOIN li.product p WHERE o.id = :orderId AND p.seller.id = :sellerId")
    Optional<Order> findSellerOrderById(@Param("orderId") Long orderId, @Param("sellerId") Long sellerId);

    @Query("SELECT COUNT(o) > 0 FROM Order o JOIN o.lignes li JOIN li.product p WHERE o.id = :orderId AND p.seller.id = :sellerId")
    boolean sellerOwnsOrder(@Param("orderId") Long orderId, @Param("sellerId") Long sellerId);

    @Query("SELECT COALESCE(SUM(o.totalTTC), 0) FROM Order o WHERE o.statut = 'DELIVERED'")
    BigDecimal getTotalRevenu();

    @Query("SELECT COALESCE(SUM(o.totalTTC), 0) FROM Order o JOIN o.lignes li JOIN li.product p " +
           "WHERE p.seller.id = :sellerId AND o.statut = 'DELIVERED'")
    BigDecimal getRevenuBySeller(@Param("sellerId") Long sellerId);

    @Query("SELECT COUNT(o) FROM Order o JOIN o.lignes li JOIN li.product p " +
           "WHERE p.seller.id = :sellerId AND o.statut = :statut")
    Long countBySellerAndStatus(@Param("sellerId") Long sellerId, @Param("statut") OrderStatus statut);

    List<Order> findTop10ByOrderByDateCommandeDesc();

    @Query("SELECT COUNT(o) FROM Order o WHERE o.statut = :statut")
    Long countByStatut(@Param("statut") OrderStatus statut);
}
