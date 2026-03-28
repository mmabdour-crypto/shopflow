package com.shopflow.service;

import com.shopflow.dto.request.OrderRequest;
import com.shopflow.dto.response.AddressResponse;
import com.shopflow.dto.response.OrderItemResponse;
import com.shopflow.dto.response.OrderResponse;
import com.shopflow.entity.Address;
import com.shopflow.entity.Cart;
import com.shopflow.entity.CartItem;
import com.shopflow.entity.Coupon;
import com.shopflow.entity.Order;
import com.shopflow.entity.Order.OrderStatus;
import com.shopflow.entity.OrderItem;
import com.shopflow.entity.Product;
import com.shopflow.entity.ProductVariant;
import com.shopflow.entity.User;
import com.shopflow.exception.BusinessException;
import com.shopflow.exception.ResourceNotFoundException;
import com.shopflow.repository.AddressRepository;
import com.shopflow.repository.CartRepository;
import com.shopflow.repository.CouponRepository;
import com.shopflow.repository.OrderRepository;
import com.shopflow.repository.ProductRepository;
import com.shopflow.repository.ProductVariantRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {

    private static final BigDecimal FRAIS_LIVRAISON = BigDecimal.valueOf(5.99);

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final AddressRepository addressRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final CouponRepository couponRepository;

    @Transactional
    public OrderResponse placeOrder(Long userId, OrderRequest.PlaceOrder request) {
        Cart cart = cartRepository.findByCustomerId(userId)
                .orElseThrow(() -> new BusinessException("Panier introuvable"));

        if (cart.getLignes().isEmpty()) {
            throw new BusinessException("Votre panier est vide");
        }

        Address address = addressRepository.findById(request.getAddressId())
                .orElseThrow(() -> new ResourceNotFoundException("Adresse", request.getAddressId()));

        if (!address.getUser().getId().equals(userId)) {
            throw new BusinessException("Cette adresse ne vous appartient pas");
        }

        BigDecimal sousTotal = BigDecimal.ZERO;
        List<OrderItem> items = new ArrayList<>();
        User customer = cart.getCustomer();

        Order order = Order.builder()
                .customer(customer)
                .statut(OrderStatus.PENDING)
                .numeroCommande(generateNumeroCommande())
                .adresseLivraison(address)
                .fraisLivraison(FRAIS_LIVRAISON)
                .isNew(true)
                .build();

        for (CartItem ci : cart.getLignes()) {
            Product product = ci.getProduct();
            ProductVariant variant = ci.getVariant();

            int stockDispo = variant != null ? variant.getStockSupplementaire() : product.getStock();
            if (stockDispo < ci.getQuantite()) {
                throw new BusinessException(
                        "Stock insuffisant pour: " + product.getNom()
                                + " (demande: " + ci.getQuantite() + ", disponible: " + stockDispo + ")"
                );
            }

            BigDecimal prix = product.isEnPromotion() ? product.getPrixPromo() : product.getPrix();
            if (variant != null) {
                prix = prix.add(variant.getPrixDelta());
            }

            if (variant != null) {
                variant.setStockSupplementaire(variant.getStockSupplementaire() - ci.getQuantite());
                variantRepository.save(variant);
            } else {
                product.setStock(product.getStock() - ci.getQuantite());
            }

            product.setNombreVentes(product.getNombreVentes() + ci.getQuantite());
            productRepository.save(product);

            BigDecimal itemTotal = prix.multiply(BigDecimal.valueOf(ci.getQuantite()));
            sousTotal = sousTotal.add(itemTotal);

            OrderItem oi = OrderItem.builder()
                    .order(order)
                    .product(product)
                    .variant(variant)
                    .quantite(ci.getQuantite())
                    .prixUnitaire(prix)
                    .build();
            items.add(oi);
        }

        BigDecimal remise = BigDecimal.ZERO;
        String codeCoupon = null;
        if (cart.getCoupon() != null && cart.getCoupon().isValide()) {
            Coupon coupon = cart.getCoupon();
            if (coupon.getType() == Coupon.CouponType.PERCENT) {
                remise = sousTotal.multiply(coupon.getValeur()).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            } else {
                remise = coupon.getValeur().min(sousTotal);
            }
            codeCoupon = coupon.getCode();
            coupon.setUsagesActuels(coupon.getUsagesActuels() + 1);
            couponRepository.save(coupon);
        }

        BigDecimal total = sousTotal.subtract(remise).add(FRAIS_LIVRAISON).max(BigDecimal.ZERO);

        order.setSousTotal(sousTotal);
        order.setRemiseCoupon(remise);
        order.setTotalTTC(total);
        order.setCodeCouponApplique(codeCoupon);
        order.setLignes(items);

        orderRepository.save(order);

        cart.getLignes().clear();
        cart.setCoupon(null);
        cartRepository.save(cart);

        log.info("Commande {} creee pour userId={}", order.getNumeroCommande(), userId);
        return toResponse(order);
    }

    @Transactional(readOnly = true)
    public OrderResponse findById(Long id, Long userId, String role) {
        Order order;

        if (role.contains("ADMIN")) {
            order = orderRepository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Commande", id));
        } else if (role.contains("SELLER")) {
            order = orderRepository.findSellerOrderById(id, userId)
                    .orElseThrow(() -> new BusinessException("Acces refuse a cette commande"));
        } else {
            order = orderRepository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Commande", id));
            if (!order.getCustomer().getId().equals(userId)) {
                throw new BusinessException("Acces refuse a cette commande");
            }
        }

        return toResponse(order);
    }

    @Transactional(readOnly = true)
    public Page<OrderResponse> findMyOrders(Long userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return orderRepository.findByCustomerIdOrderByDateCommandeDesc(userId, pageable).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<OrderResponse> findAll(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("dateCommande").descending());
        return orderRepository.findAll(pageable).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<OrderResponse> findBySeller(Long sellerId, int page, int size) {
        return orderRepository.findBySellerIdOrderByDateDesc(sellerId, PageRequest.of(page, size))
                .map(this::toResponse);
    }

    @Transactional
    public OrderResponse updateStatus(Long id, OrderRequest.UpdateStatus request, Long userId, String role) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Commande", id));

        if (role.contains("SELLER") && !role.contains("ADMIN") && !orderRepository.sellerOwnsOrder(id, userId)) {
            throw new BusinessException("Vous ne pouvez pas gerer cette commande");
        }

        OrderStatus newStatus = OrderStatus.valueOf(request.getStatut());
        validateStatusTransition(order.getStatut(), newStatus);
        order.setStatut(newStatus);
        order.setNew(false);
        return toResponse(orderRepository.save(order));
    }

    @Transactional
    public OrderResponse cancel(Long id, Long userId) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Commande", id));

        if (!order.getCustomer().getId().equals(userId)) {
            throw new BusinessException("Vous ne pouvez pas annuler cette commande");
        }

        if (order.getStatut() != OrderStatus.PENDING && order.getStatut() != OrderStatus.PAID) {
            throw new BusinessException("Cette commande ne peut plus etre annulee (statut: " + order.getStatut() + ")");
        }

        for (OrderItem oi : order.getLignes()) {
            if (oi.getVariant() != null) {
                oi.getVariant().setStockSupplementaire(oi.getVariant().getStockSupplementaire() + oi.getQuantite());
                variantRepository.save(oi.getVariant());
            } else {
                oi.getProduct().setStock(oi.getProduct().getStock() + oi.getQuantite());
            }

            oi.getProduct().setNombreVentes(Math.max(0, oi.getProduct().getNombreVentes() - oi.getQuantite()));
            productRepository.save(oi.getProduct());
        }

        order.setStatut(order.getStatut() == OrderStatus.PAID ? OrderStatus.REFUNDED : OrderStatus.CANCELLED);
        log.info("Commande {} annulee", order.getNumeroCommande());
        return toResponse(orderRepository.save(order));
    }

    private void validateStatusTransition(OrderStatus current, OrderStatus next) {
        Map<OrderStatus, List<OrderStatus>> allowed = Map.of(
                OrderStatus.PENDING, List.of(OrderStatus.PAID, OrderStatus.CANCELLED),
                OrderStatus.PAID, List.of(OrderStatus.PROCESSING, OrderStatus.REFUNDED),
                OrderStatus.PROCESSING, List.of(OrderStatus.SHIPPED),
                OrderStatus.SHIPPED, List.of(OrderStatus.DELIVERED)
        );

        if (!allowed.getOrDefault(current, List.of()).contains(next)) {
            throw new BusinessException("Transition de statut invalide: " + current + " -> " + next);
        }
    }

    private String generateNumeroCommande() {
        String date = DateTimeFormatter.ofPattern("yyyy").format(LocalDateTime.now());
        String unique = String.format("%05d", new Random().nextInt(99999));
        return "ORD-" + date + "-" + unique;
    }

    public OrderResponse toResponse(Order o) {
        List<OrderItemResponse> lignes = o.getLignes().stream().map(oi -> {
            Product p = oi.getProduct();
            String image = (p.getImages() != null && !p.getImages().isEmpty()) ? p.getImages().get(0) : null;
            return OrderItemResponse.builder()
                    .id(oi.getId())
                    .productId(p.getId())
                    .productNom(p.getNom())
                    .productImage(image)
                    .variantId(oi.getVariant() != null ? oi.getVariant().getId() : null)
                    .variantLabel(oi.getVariant() != null ? oi.getVariant().getAttribut() + ": " + oi.getVariant().getValeur() : null)
                    .quantite(oi.getQuantite())
                    .prixUnitaire(oi.getPrixUnitaire())
                    .sousTotal(oi.getPrixUnitaire().multiply(BigDecimal.valueOf(oi.getQuantite())))
                    .build();
        }).collect(Collectors.toList());

        Address addr = o.getAdresseLivraison();
        AddressResponse addrResp = addr != null
                ? AddressResponse.builder()
                .id(addr.getId())
                .rue(addr.getRue())
                .ville(addr.getVille())
                .codePostal(addr.getCodePostal())
                .pays(addr.getPays())
                .principal(addr.isPrincipal())
                .build()
                : null;

        return OrderResponse.builder()
                .id(o.getId())
                .numeroCommande(o.getNumeroCommande())
                .statut(o.getStatut())
                .customerId(o.getCustomer().getId())
                .customerNom(o.getCustomer().getPrenom() + " " + o.getCustomer().getNom())
                .adresseLivraison(addrResp)
                .sousTotal(o.getSousTotal())
                .fraisLivraison(o.getFraisLivraison())
                .remiseCoupon(o.getRemiseCoupon())
                .totalTTC(o.getTotalTTC())
                .codeCouponApplique(o.getCodeCouponApplique())
                .dateCommande(o.getDateCommande())
                .isNew(o.isNew())
                .lignes(lignes)
                .build();
    }
}
