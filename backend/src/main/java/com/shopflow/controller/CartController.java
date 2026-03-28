package com.shopflow.controller;

import com.shopflow.dto.request.CartRequest;
import com.shopflow.dto.response.*;
import com.shopflow.security.CustomUserDetails;
import com.shopflow.service.CartService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
@Tag(name = "Panier")
public class CartController {

    private final CartService cartService;

    @GetMapping
    public ResponseEntity<ApiResponse<CartResponse>> getCart(@AuthenticationPrincipal CustomUserDetails u) {
        return ResponseEntity.ok(ApiResponse.ok(cartService.getCart(u.getUser().getId())));
    }

    @PostMapping("/items")
    public ResponseEntity<ApiResponse<CartResponse>> addItem(@Valid @RequestBody CartRequest.AddItem request,
                                                              @AuthenticationPrincipal CustomUserDetails u) {
        return ResponseEntity.ok(ApiResponse.ok("Article ajouté", cartService.addItem(u.getUser().getId(), request)));
    }

    @PutMapping("/items/{itemId}")
    public ResponseEntity<ApiResponse<CartResponse>> updateItem(@PathVariable Long itemId,
                                                                 @Valid @RequestBody CartRequest.UpdateItem request,
                                                                 @AuthenticationPrincipal CustomUserDetails u) {
        return ResponseEntity.ok(ApiResponse.ok("Quantité modifiée", cartService.updateItem(u.getUser().getId(), itemId, request)));
    }

    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<ApiResponse<CartResponse>> removeItem(@PathVariable Long itemId,
                                                                 @AuthenticationPrincipal CustomUserDetails u) {
        return ResponseEntity.ok(ApiResponse.ok("Article retiré", cartService.removeItem(u.getUser().getId(), itemId)));
    }

    @PostMapping("/coupon")
    public ResponseEntity<ApiResponse<CartResponse>> applyCoupon(@Valid @RequestBody CartRequest.ApplyCoupon request,
                                                                   @AuthenticationPrincipal CustomUserDetails u) {
        return ResponseEntity.ok(ApiResponse.ok("Coupon appliqué", cartService.applyCoupon(u.getUser().getId(), request)));
    }

    @DeleteMapping("/coupon")
    public ResponseEntity<ApiResponse<CartResponse>> removeCoupon(@AuthenticationPrincipal CustomUserDetails u) {
        return ResponseEntity.ok(ApiResponse.ok("Coupon retiré", cartService.removeCoupon(u.getUser().getId())));
    }
}
