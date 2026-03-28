package com.shopflow.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

public class AuthRequest {

    @Data
    public static class Register {
        @Email @NotBlank
        private String email;

        @NotBlank
        @Size(min = 8, message = "Le mot de passe doit contenir au moins 8 caractères")
        private String motDePasse;

        @NotBlank private String prenom;
        @NotBlank private String nom;

        // For seller registration
        private String nomBoutique;
        private String descriptionBoutique;
        private String logo;

        private boolean isSeller = false;
    }

    @Data
    public static class Login {
        @Email @NotBlank
        private String email;
        @NotBlank
        private String motDePasse;
    }

    @Data
    public static class RefreshTokenRequest {
        @NotBlank
        private String refreshToken;
    }

    @Data
    public static class ResetPasswordRequest {
        @NotBlank
        private String token;
        @NotBlank @Size(min = 8)
        private String newPassword;
    }
}
