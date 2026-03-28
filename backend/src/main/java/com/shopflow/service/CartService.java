package com.shopflow.service;

import com.shopflow.dto.request.CartRequest;
import com.shopflow.dto.response.*;
import com.shopflow.entity.*;
import com.shopflow.exception.*;
import com.shopflow.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CartService {

    private static final BigDecimal FRAIS_LIVRAISON = BigDecimal.valueOf(5.99);

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final CouponRepository couponRepository;

    @Transactional(readOnly = true)
    public CartResponse getCart(Long userId) {
        Cart cart = getOrCreateCart(userId);
        return toResponse(cart);
    }

    @Transactional
    public CartResponse addItem(Long userId, CartRequest.AddItem request) {
        Cart cart = getOrCreateCart(userId);
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Produit", request.getProductId()));

        if (!product.isActif()) throw new BusinessException("Ce produit n'est plus disponible");

        ProductVariant variant = null;
        if (request.getVariantId() != null) {
            variant = variantRepository.findById(request.getVariantId())
                    .orElseThrow(() -> new ResourceNotFoundException("Variante", request.getVariantId()));
        }

        int stockDispo = getStockDisponible(product, variant);
        if (stockDispo < request.getQuantite()) {
            throw new BusinessException("Stock insuffisant. Disponible: " + stockDispo);
        }

        // Check if item already exists
        final ProductVariant finalVariant = variant;
        CartItem existing = cart.getLignes().stream()
                .filter(ci -> ci.getProduct().getId().equals(product.getId())
                        && (finalVariant == null ? ci.getVariant() == null : finalVariant.getId().equals(ci.getVariant() != null ? ci.getVariant().getId() : null)))
                .findFirst().orElse(null);

        if (existing != null) {
            int newQty = existing.getQuantite() + request.getQuantite();
            if (stockDispo < newQty) throw new BusinessException("Stock insuffisant. Disponible: " + stockDispo);
            existing.setQuantite(newQty);
        } else {
            CartItem item = CartItem.builder()
                    .cart(cart).product(product).variant(variant)
                    .quantite(request.getQuantite()).build();
            cart.getLignes().add(item);
        }

        cart.setDateModification(LocalDateTime.now());
        cartRepository.save(cart);
        return toResponse(cart);
    }

    @Transactional
    public CartResponse updateItem(Long userId, Long itemId, CartRequest.UpdateItem request) {
        Cart cart = getOrCreateCart(userId);
        CartItem item = cart.getLignes().stream()
                .filter(ci -> ci.getId().equals(itemId))
                .findFirst().orElseThrow(() -> new ResourceNotFoundException("Article du panier", itemId));

        if (request.getQuantite() == 0) {
            cart.getLignes().remove(item);
        } else {
            int stockDispo = getStockDisponible(item.getProduct(), item.getVariant());
            if (stockDispo < request.getQuantite()) {
                throw new BusinessException("Stock insuffisant. Disponible: " + stockDispo);
            }
            item.setQuantite(request.getQuantite());
        }
        cart.setDateModification(LocalDateTime.now());
        return toResponse(cartRepository.save(cart));
    }

    @Transactional
    public CartResponse removeItem(Long userId, Long itemId) {
        Cart cart = getOrCreateCart(userId);
        cart.getLignes().removeIf(ci -> ci.getId().equals(itemId));
        cart.setDateModification(LocalDateTime.now());
        return toResponse(cartRepository.save(cart));
    }

    @Transactional
    public CartResponse applyCoupon(Long userId, CartRequest.ApplyCoupon request) {
        Cart cart = getOrCreateCart(userId);
        Coupon coupon = couponRepository.findByCode(request.getCode())
                .orElseThrow(() -> new BusinessException("Code promo invalide: " + request.getCode()));
        if (!coupon.isValide()) throw new BusinessException("Ce code promo est expiré ou épuisé");
        cart.setCoupon(coupon);
        cart.setDateModification(LocalDateTime.now());
        return toResponse(cartRepository.save(cart));
    }

    @Transactional
    public CartResponse removeCoupon(Long userId) {
        Cart cart = getOrCreateCart(userId);
        cart.setCoupon(null);
        cart.setDateModification(LocalDateTime.now());
        return toResponse(cartRepository.save(cart));
    }

    private Cart getOrCreateCart(Long userId) {
        return cartRepository.findByCustomerId(userId).orElseGet(() -> {
            User user = new User();
            user.setId(userId);
            Cart cart = Cart.builder().customer(user).build();
            return cartRepository.save(cart);
        });
    }

    private int getStockDisponible(Product product, ProductVariant variant) {
        if (variant != null) return variant.getStockSupplementaire();
        return product.getStock();
    }

    public CartResponse toResponse(Cart cart) {
        List<CartItemResponse> lignes = cart.getLignes().stream()
                .map(this::toItemResponse).collect(Collectors.toList());

        BigDecimal sousTotal = lignes.stream()
                .map(CartItemResponse::getSousTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal remise = BigDecimal.ZERO;
        String codeCoupon = null;
        if (cart.getCoupon() != null && cart.getCoupon().isValide()) {
            Coupon c = cart.getCoupon();
            codeCoupon = c.getCode();
            if (c.getType() == Coupon.CouponType.PERCENT) {
                remise = sousTotal.multiply(c.getValeur()).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            } else {
                remise = c.getValeur().min(sousTotal);
            }
        }

        BigDecimal frais = lignes.isEmpty() ? BigDecimal.ZERO : FRAIS_LIVRAISON;
        BigDecimal total = sousTotal.subtract(remise).add(frais).max(BigDecimal.ZERO);

        return CartResponse.builder()
                .id(cart.getId())
                .lignes(lignes)
                .sousTotal(sousTotal)
                .fraisLivraison(frais)
                .remiseCoupon(remise)
                .totalTTC(total)
                .codeCoupon(codeCoupon)
                .dateModification(cart.getDateModification())
                .build();
    }

    private CartItemResponse toItemResponse(CartItem ci) {
        Product p = ci.getProduct();
        BigDecimal prix = p.isEnPromotion() ? p.getPrixPromo() : p.getPrix();
        if (ci.getVariant() != null) prix = prix.add(ci.getVariant().getPrixDelta());
        String image = (p.getImages() != null && !p.getImages().isEmpty()) ? p.getImages().get(0) : null;
        String variantLabel = ci.getVariant() != null
                ? ci.getVariant().getAttribut() + ": " + ci.getVariant().getValeur() : null;

        return CartItemResponse.builder()
                .id(ci.getId())
                .productId(p.getId()).productNom(p.getNom()).productImage(image)
                .prixUnitaire(prix)
                .variantId(ci.getVariant() != null ? ci.getVariant().getId() : null)
                .variantLabel(variantLabel)
                .quantite(ci.getQuantite())
                .stockDisponible(getStockDisponible(p, ci.getVariant()))
                .sousTotal(prix.multiply(BigDecimal.valueOf(ci.getQuantite())))
                .build();
    }
}
