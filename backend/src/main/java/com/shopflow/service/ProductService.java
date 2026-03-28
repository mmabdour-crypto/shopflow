package com.shopflow.service;

import com.shopflow.dto.request.ProductRequest;
import com.shopflow.dto.response.*;
import com.shopflow.entity.*;
import com.shopflow.exception.*;
import com.shopflow.repository.*;
import com.shopflow.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductVariantRepository variantRepository;
    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public Page<ProductResponse> findAll(Long categoryId, BigDecimal prixMin, BigDecimal prixMax,
                                         Long sellerId, String sort, int page, int size) {
        Sort sorting = switch (sort != null ? sort : "dateCreation") {
            case "prix_asc" -> Sort.by("prix").ascending();
            case "prix_desc" -> Sort.by("prix").descending();
            case "popularite" -> Sort.by("nombreVentes").descending();
            default -> Sort.by("dateCreation").descending();
        };
        Pageable pageable = PageRequest.of(page, size, sorting);
        return productRepository.findWithFilters(categoryId, prixMin, prixMax, sellerId, pageable)
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public ProductResponse findById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Produit", id));
        return toDetailResponse(product);
    }

    @Transactional(readOnly = true)
    public Page<ProductResponse> search(String q, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return productRepository.searchFullText(q, pageable).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> topSelling() {
        return productRepository.findTopSelling(PageRequest.of(0, 10))
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public ProductResponse create(ProductRequest.Create request, CustomUserDetails userDetails) {
        User seller = userRepository.findById(userDetails.getUser().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur", userDetails.getUser().getId()));

        Set<Category> categories = new HashSet<>();
        if (request.getCategoryIds() != null) {
            categories = new HashSet<>(categoryRepository.findAllById(request.getCategoryIds()));
        }

        Product product = Product.builder()
                .seller(seller)
                .nom(request.getNom())
                .description(request.getDescription())
                .prix(request.getPrix())
                .prixPromo(request.getPrixPromo())
                .stock(request.getStock() != null ? request.getStock() : 0)
                .categories(categories)
                .images(request.getImages() != null ? request.getImages() : new ArrayList<>())
                .build();

        productRepository.save(product);
        log.info("Produit créé: {} par vendeur {}", product.getNom(), seller.getEmail());
        return toResponse(product);
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest.Update request, CustomUserDetails userDetails) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Produit", id));

        checkSellerOwnership(product, userDetails);

        if (request.getNom() != null) product.setNom(request.getNom());
        if (request.getDescription() != null) product.setDescription(request.getDescription());
        if (request.getPrix() != null) product.setPrix(request.getPrix());
        if (request.getPrixPromo() != null) product.setPrixPromo(request.getPrixPromo());
        if (request.getStock() != null) product.setStock(request.getStock());
        if (request.getActif() != null) product.setActif(request.getActif());
        if (request.getImages() != null) product.setImages(request.getImages());
        if (request.getCategoryIds() != null) {
            Set<Category> cats = new HashSet<>(categoryRepository.findAllById(request.getCategoryIds()));
            product.setCategories(cats);
        }

        return toResponse(productRepository.save(product));
    }

    @Transactional
    public void delete(Long id, CustomUserDetails userDetails) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Produit", id));
        checkSellerOwnership(product, userDetails);
        product.setActif(false);
        productRepository.save(product);
    }

    @Transactional
    public ProductVariantResponse addVariant(Long productId, ProductRequest.VariantCreate request, CustomUserDetails userDetails) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Produit", productId));
        checkSellerOwnership(product, userDetails);

        ProductVariant variant = ProductVariant.builder()
                .product(product)
                .attribut(request.getAttribut())
                .valeur(request.getValeur())
                .stockSupplementaire(request.getStockSupplementaire())
                .prixDelta(request.getPrixDelta())
                .build();
        variantRepository.save(variant);
        return toVariantResponse(variant);
    }

    private void checkSellerOwnership(Product product, CustomUserDetails userDetails) {
        boolean isAdmin = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (!isAdmin && !product.getSeller().getId().equals(userDetails.getUser().getId())) {
            throw new AccessDeniedException("Vous n'êtes pas propriétaire de ce produit");
        }
    }

    public ProductResponse toResponse(Product p) {
        Double noteMoyenne = reviewRepository.findAvgNoteByProductId(p.getId()).orElse(null);
        return ProductResponse.builder()
                .id(p.getId())
                .sellerId(p.getSeller().getId())
                .sellerNom(p.getSeller().getPrenom() + " " + p.getSeller().getNom())
                .nomBoutique(p.getSeller().getSellerProfile() != null ? p.getSeller().getSellerProfile().getNomBoutique() : null)
                .nom(p.getNom())
                .description(p.getDescription())
                .prix(p.getPrix())
                .prixPromo(p.getPrixPromo())
                .stock(p.getStock())
                .actif(p.isActif())
                .enPromotion(p.isEnPromotion())
                .pourcentageRemise(p.getPourcentageRemise())
                .dateCreation(p.getDateCreation())
                .nombreVentes(p.getNombreVentes())
                .noteMoyenne(noteMoyenne)
                .categories(p.getCategories().stream().map(this::toCategoryResponse).collect(Collectors.toSet()))
                .images(p.getImages())
                .variantes(p.getVariantes().stream().map(this::toVariantResponse).collect(Collectors.toList()))
                .build();
    }

    private ProductResponse toDetailResponse(Product p) {
        return toResponse(p);
    }

    private CategoryResponse toCategoryResponse(Category c) {
        return CategoryResponse.builder()
                .id(c.getId()).nom(c.getNom()).description(c.getDescription())
                .parentId(c.getParent() != null ? c.getParent().getId() : null)
                .build();
    }

    private ProductVariantResponse toVariantResponse(ProductVariant v) {
        return ProductVariantResponse.builder()
                .id(v.getId()).attribut(v.getAttribut()).valeur(v.getValeur())
                .stockSupplementaire(v.getStockSupplementaire()).prixDelta(v.getPrixDelta())
                .build();
    }
}
