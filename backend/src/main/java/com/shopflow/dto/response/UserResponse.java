package com.shopflow.dto.response;

import com.shopflow.entity.User;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data @Builder
public class UserResponse {
    private Long id;
    private String email;
    private String prenom;
    private String nom;
    private User.Role role;
    private boolean actif;
    private LocalDateTime dateCreation;
    private List<AddressResponse> addresses;
    private SellerProfileResponse sellerProfile;
}
