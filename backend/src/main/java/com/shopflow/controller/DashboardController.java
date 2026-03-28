package com.shopflow.controller;

import com.shopflow.dto.response.*;
import com.shopflow.security.CustomUserDetails;
import com.shopflow.service.DashboardService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DashboardResponse.Admin>> adminDashboard() {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.adminDashboard()));
    }

    @GetMapping("/seller")
    @PreAuthorize("hasAnyRole('SELLER','ADMIN')")
    public ResponseEntity<ApiResponse<DashboardResponse.Seller>> sellerDashboard(@AuthenticationPrincipal CustomUserDetails u) {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.sellerDashboard(u.getUser().getId())));
    }
}
