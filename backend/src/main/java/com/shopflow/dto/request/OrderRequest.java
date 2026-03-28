package com.shopflow.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import com.shopflow.entity.Coupon;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class OrderRequest {
    @Data
    public static class PlaceOrder {
        @NotNull private Long addressId;
    }

    @Data
    public static class UpdateStatus {
        @NotNull private String statut;
    }
}
