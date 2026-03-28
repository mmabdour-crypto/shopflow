package com.shopflow.controller;

import com.shopflow.dto.request.OrderRequest;
import com.shopflow.dto.response.ApiResponse;
import com.shopflow.dto.response.OrderResponse;
import com.shopflow.security.CustomUserDetails;
import com.shopflow.service.OrderService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@Tag(name = "Commandes")
public class OrderController {

    private final OrderService orderService;

    @PostMapping
    public ResponseEntity<ApiResponse<OrderResponse>> placeOrder(
            @Valid @RequestBody OrderRequest.PlaceOrder request,
            @AuthenticationPrincipal CustomUserDetails u) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Commande passee", orderService.placeOrder(u.getUser().getId(), request)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<OrderResponse>> findById(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails u) {
        String role = u.getAuthorities().stream().findFirst().map(a -> a.getAuthority()).orElse("");
        return ResponseEntity.ok(ApiResponse.ok(orderService.findById(id, u.getUser().getId(), role)));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<Page<OrderResponse>>> myOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal CustomUserDetails u) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.findMyOrders(u.getUser().getId(), page, size)));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<OrderResponse>>> findAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.findAll(page, size)));
    }

    @GetMapping("/seller")
    @PreAuthorize("hasAnyRole('SELLER','ADMIN')")
    public ResponseEntity<ApiResponse<Page<OrderResponse>>> sellerOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @AuthenticationPrincipal CustomUserDetails u) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.findBySeller(u.getUser().getId(), page, size)));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SELLER','ADMIN')")
    public ResponseEntity<ApiResponse<OrderResponse>> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody OrderRequest.UpdateStatus request,
            @AuthenticationPrincipal CustomUserDetails u) {
        String role = u.getAuthorities().stream().findFirst().map(a -> a.getAuthority()).orElse("");
        return ResponseEntity.ok(
                ApiResponse.ok("Statut mis a jour", orderService.updateStatus(id, request, u.getUser().getId(), role))
        );
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<OrderResponse>> cancel(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails u) {
        return ResponseEntity.ok(ApiResponse.ok("Commande annulee", orderService.cancel(id, u.getUser().getId())));
    }
}
