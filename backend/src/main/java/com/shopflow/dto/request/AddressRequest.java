package com.shopflow.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

public class AddressRequest {
    @Data
    public static class Create {
        @NotBlank private String rue;
        @NotBlank private String ville;
        @NotBlank private String codePostal;
        @NotBlank private String pays;
        private boolean principal = false;
    }
}
