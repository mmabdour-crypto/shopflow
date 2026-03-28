package com.shopflow.controller;

import com.shopflow.dto.request.CouponRequest;
import com.shopflow.dto.response.*;
import com.shopflow.service.CouponService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/coupons")
@RequiredArgsConstructor
@Tag(name = "Coupons")
public class CouponController {

    private final CouponService couponService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CouponResponse>>> findAll() {
        return ResponseEntity.ok(ApiResponse.ok(couponService.findAll()));
    }

    @GetMapping("/validate/{code}")
    public ResponseEntity<ApiResponse<CouponResponse>> validate(@PathVariable String code) {
        return ResponseEntity.ok(ApiResponse.ok(couponService.validate(code)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CouponResponse>> create(@Valid @RequestBody CouponRequest.Create request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Coupon créé", couponService.create(request)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CouponResponse>> update(@PathVariable Long id, @RequestBody CouponRequest.Update request) {
        return ResponseEntity.ok(ApiResponse.ok("Coupon modifié", couponService.update(id, request)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        couponService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Coupon supprimé", null));
    }
}
