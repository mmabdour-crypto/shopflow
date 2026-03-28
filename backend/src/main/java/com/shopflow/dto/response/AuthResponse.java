package com.shopflow.dto.response;

import com.shopflow.entity.User;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data @Builder
public class AuthResponse {
    private String accessToken;
    private String refreshToken;
    private String tokenType;
    private Long userId;
    private String email;
    private String prenom;
    private String nom;
    private User.Role role;
}
