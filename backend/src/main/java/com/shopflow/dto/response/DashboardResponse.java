package com.shopflow.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

public class DashboardResponse {

    @Data @Builder
    public static class Admin {
        private BigDecimal chiffreAffairesGlobal;
        private Long nombreCommandesTotal;
        private Long nombreCommandesEnAttente;
        private Long nombreUtilisateurs;
        private Long nombreProduits;
        private List<ProductResponse> topProduits;
        private List<SellerProfileResponse> topVendeurs;
        private List<OrderResponse> commandesRecentes;
    }

    @Data @Builder
    public static class Seller {
        private BigDecimal revenus;
        private Long commandesEnAttente;
        private Long commandesEnCours;
        private Long produitsActifs;
        private Long alertesStockFaible;
        private List<OrderResponse> commandesRecentes;
    }

    @Data @Builder
    public static class Customer {
        private Long commandesEnCours;
        private Long commandesLivrees;
        private List<OrderResponse> mesCommandesRecentes;
        private List<ReviewResponse> mesDerniersAvis;
    }
}
