package com.shopflow.dto.request;

import com.shopflow.entity.Coupon.CouponType;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class CouponRequest {
    @Data
    public static class Create {
        @NotBlank private String code;
        @NotNull private CouponType type;
        @NotNull @Positive private BigDecimal valeur;
        private LocalDateTime dateExpiration;
        private Integer usagesMax;
    }

    @Data
    public static class Update {
        private CouponType type;
        private BigDecimal valeur;
        private LocalDateTime dateExpiration;
        private Integer usagesMax;
        private Boolean actif;
    }
}
