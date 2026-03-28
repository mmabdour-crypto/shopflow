package com.shopflow.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import com.shopflow.entity.Coupon.CouponType;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class ReviewRequest {
    @Data
    public static class Create {
        @NotNull private Long productId;
        @NotNull @Min(1) @Max(5) private Integer note;
        private String commentaire;
    }
}
