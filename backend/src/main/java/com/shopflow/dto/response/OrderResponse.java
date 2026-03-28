package com.shopflow.dto.response;

import com.shopflow.entity.Order.OrderStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data @Builder
public class OrderResponse {
    private Long id;
    private String numeroCommande;
    private OrderStatus statut;
    private Long customerId;
    private String customerNom;
    private AddressResponse adresseLivraison;
    private BigDecimal sousTotal;
    private BigDecimal fraisLivraison;
    private BigDecimal remiseCoupon;
    private BigDecimal totalTTC;
    private String codeCouponApplique;
    private LocalDateTime dateCommande;
    private boolean isNew;
    private List<OrderItemResponse> lignes;
}
