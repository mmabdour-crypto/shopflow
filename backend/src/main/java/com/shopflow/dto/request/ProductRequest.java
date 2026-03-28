package com.shopflow.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

public class ProductRequest {
    @Data
    public static class Create {
        @NotBlank private String nom;
        private String description;
        @NotNull @Positive private BigDecimal prix;
        private BigDecimal prixPromo;
        @Min(0) private Integer stock = 0;
        private Set<Long> categoryIds;
        private List<String> images;
    }

    @Data
    public static class Update {
        private String nom;
        private String description;
        @Positive private BigDecimal prix;
        private BigDecimal prixPromo;
        @Min(0) private Integer stock;
        private Set<Long> categoryIds;
        private List<String> images;
        private Boolean actif;
    }

    @Data
    public static class VariantCreate {
        @NotBlank private String attribut;
        @NotBlank private String valeur;
        @Min(0) private Integer stockSupplementaire = 0;
        private BigDecimal prixDelta = BigDecimal.ZERO;
    }
}
