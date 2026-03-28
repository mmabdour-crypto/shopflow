package com.shopflow.service;

import com.shopflow.dto.response.*;
import com.shopflow.entity.Order.OrderStatus;
import com.shopflow.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final SellerProfileRepository sellerProfileRepository;
    private final ReviewRepository reviewRepository;
    private final OrderService orderService;
    private final ProductService productService;

    @Transactional(readOnly = true)
    public DashboardResponse.Admin adminDashboard() {
        return DashboardResponse.Admin.builder()
                .chiffreAffairesGlobal(orderRepository.getTotalRevenu())
                .nombreCommandesTotal(orderRepository.count())
                .nombreCommandesEnAttente(orderRepository.countByStatut(OrderStatus.PENDING))
                .nombreUtilisateurs(userRepository.count())
                .nombreProduits(productRepository.count())
                .topProduits(productRepository.findTopSelling(PageRequest.of(0, 5))
                        .stream().map(productService::toResponse).collect(Collectors.toList()))
                .topVendeurs(sellerProfileRepository.findAll(PageRequest.of(0, 5)).getContent()
                        .stream().map(sp -> SellerProfileResponse.builder()
                                .id(sp.getId()).userId(sp.getUser().getId())
                                .nomBoutique(sp.getNomBoutique()).note(sp.getNote()).build())
                        .collect(Collectors.toList()))
                .commandesRecentes(orderRepository.findTop10ByOrderByDateCommandeDesc()
                        .stream().map(orderService::toResponse).collect(Collectors.toList()))
                .build();
    }

    @Transactional(readOnly = true)
    public DashboardResponse.Seller sellerDashboard(Long sellerId) {
        return DashboardResponse.Seller.builder()
                .revenus(orderRepository.getRevenuBySeller(sellerId))
                .commandesEnAttente(orderRepository.countBySellerAndStatus(sellerId, OrderStatus.PENDING))
                .commandesEnCours(orderRepository.countBySellerAndStatus(sellerId, OrderStatus.PROCESSING))
                .produitsActifs(productRepository.findBySellerId(sellerId, PageRequest.of(0, 1)).getTotalElements())
                .alertesStockFaible(productRepository.countLowStock(sellerId, 5))
                .commandesRecentes(orderRepository.findBySellerIdOrderByDateDesc(sellerId, PageRequest.of(0, 5))
                        .getContent().stream().map(orderService::toResponse).collect(Collectors.toList()))
                .build();
    }
}
