package com.shopflow.controller;

import com.shopflow.dto.request.AuthRequest;
import com.shopflow.dto.response.*;
import com.shopflow.security.CustomUserDetails;
import com.shopflow.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentification", description = "Inscription, connexion, refresh token")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    @Operation(summary = "Inscription client ou vendeur")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody AuthRequest.Register request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Inscription réussie", authService.register(request)));
    }

    @PostMapping("/login")
    @Operation(summary = "Connexion - retourne access_token + refresh_token")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody AuthRequest.Login request) {
        return ResponseEntity.ok(ApiResponse.ok("Connexion réussie", authService.login(request)));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Renouvellement du token")
    public ResponseEntity<ApiResponse<AuthResponse>> refresh(@Valid @RequestBody AuthRequest.RefreshTokenRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Token renouvelé", authService.refresh(request)));
    }

    @PostMapping("/logout")
    @Operation(summary = "Déconnexion - invalide le refresh token")
    public ResponseEntity<ApiResponse<Void>> logout(@AuthenticationPrincipal CustomUserDetails userDetails) {
        authService.logout(userDetails.getUser().getId());
        return ResponseEntity.ok(ApiResponse.ok("Déconnexion réussie", null));
    }
}
