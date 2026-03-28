package com.shopflow.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

public class CategoryRequest {
    @Data
    public static class Create {
        @NotBlank private String nom;
        private String description;
        private Long parentId;
    }

    @Data
    public static class Update {
        private String nom;
        private String description;
        private Long parentId;
    }
}
