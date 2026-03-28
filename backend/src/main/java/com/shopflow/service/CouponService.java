package com.shopflow.service;

import com.shopflow.dto.request.CouponRequest;
import com.shopflow.dto.response.CouponResponse;
import com.shopflow.entity.Coupon;
import com.shopflow.exception.*;
import com.shopflow.repository.CouponRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CouponService {

    private final CouponRepository couponRepository;

    @Transactional(readOnly = true)
    public List<CouponResponse> findAll() {
        return couponRepository.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CouponResponse validate(String code) {
        Coupon coupon = couponRepository.findByCode(code)
                .orElseThrow(() -> new BusinessException("Code promo invalide: " + code));
        if (!coupon.isValide()) throw new BusinessException("Ce code promo est expiré ou épuisé");
        return toResponse(coupon);
    }

    @Transactional
    public CouponResponse create(CouponRequest.Create request) {
        if (couponRepository.existsByCode(request.getCode())) {
            throw new BusinessException("Un coupon avec ce code existe déjà");
        }
        Coupon coupon = Coupon.builder()
                .code(request.getCode()).type(request.getType()).valeur(request.getValeur())
                .dateExpiration(request.getDateExpiration()).usagesMax(request.getUsagesMax())
                .build();
        return toResponse(couponRepository.save(coupon));
    }

    @Transactional
    public CouponResponse update(Long id, CouponRequest.Update request) {
        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon", id));
        if (request.getType() != null) coupon.setType(request.getType());
        if (request.getValeur() != null) coupon.setValeur(request.getValeur());
        if (request.getDateExpiration() != null) coupon.setDateExpiration(request.getDateExpiration());
        if (request.getUsagesMax() != null) coupon.setUsagesMax(request.getUsagesMax());
        if (request.getActif() != null) coupon.setActif(request.getActif());
        return toResponse(couponRepository.save(coupon));
    }

    @Transactional
    public void delete(Long id) {
        couponRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Coupon", id));
        couponRepository.deleteById(id);
    }

    public CouponResponse toResponse(Coupon c) {
        return CouponResponse.builder()
                .id(c.getId()).code(c.getCode()).type(c.getType()).valeur(c.getValeur())
                .dateExpiration(c.getDateExpiration()).usagesMax(c.getUsagesMax())
                .usagesActuels(c.getUsagesActuels()).actif(c.isActif()).valide(c.isValide())
                .build();
    }
}
