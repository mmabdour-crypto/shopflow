package com.shopflow.service;

import com.shopflow.dto.request.ReviewRequest;
import com.shopflow.dto.response.ReviewResponse;
import com.shopflow.entity.*;
import com.shopflow.exception.*;
import com.shopflow.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    @Transactional
    public ReviewResponse create(Long userId, ReviewRequest.Create request) {
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Produit", request.getProductId()));

        // Verify purchase
        boolean hasPurchased = orderRepository.findByCustomerIdOrderByDateCommandeDesc(userId, PageRequest.of(0, 100))
                .getContent().stream()
                .anyMatch(o -> o.getStatut() == Order.OrderStatus.DELIVERED &&
                        o.getLignes().stream().anyMatch(li -> li.getProduct().getId().equals(product.getId())));

        if (!hasPurchased) throw new BusinessException("Vous devez avoir acheté ce produit pour laisser un avis");

        if (reviewRepository.existsByCustomerIdAndProductId(userId, product.getId())) {
            throw new BusinessException("Vous avez déjà laissé un avis pour ce produit");
        }

        User customer = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", userId));

        Review review = Review.builder()
                .customer(customer).product(product)
                .note(request.getNote()).commentaire(request.getCommentaire())
                .build();

        return toResponse(reviewRepository.save(review));
    }

    @Transactional(readOnly = true)
    public Page<ReviewResponse> findByProduct(Long productId, int page, int size) {
        return reviewRepository.findByProductIdAndApprouveTrue(productId, PageRequest.of(page, size))
                .map(this::toResponse);
    }

    @Transactional
    public ReviewResponse approve(Long id) {
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Avis", id));
        review.setApprouve(true);
        return toResponse(reviewRepository.save(review));
    }

    public ReviewResponse toResponse(Review r) {
        return ReviewResponse.builder()
                .id(r.getId())
                .customerId(r.getCustomer().getId())
                .customerNom(r.getCustomer().getPrenom() + " " + r.getCustomer().getNom())
                .productId(r.getProduct().getId()).productNom(r.getProduct().getNom())
                .note(r.getNote()).commentaire(r.getCommentaire())
                .dateCreation(r.getDateCreation()).approuve(r.isApprouve())
                .build();
    }
}
