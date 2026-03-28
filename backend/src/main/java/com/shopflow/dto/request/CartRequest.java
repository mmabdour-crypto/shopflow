package com.shopflow.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class CartRequest {
    @Data
    public static class AddItem {
        @NotNull private Long productId;
        private Long variantId;
        @NotNull @Min(1) private Integer quantite;
    }

    @Data
    public static class UpdateItem {
        @NotNull @Min(0) private Integer quantite;
    }

    @Data
    public static class ApplyCoupon {
        @NotBlank private String code;
    }
}
