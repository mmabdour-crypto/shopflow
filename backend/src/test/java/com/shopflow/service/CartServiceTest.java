package com.shopflow.service;

import com.shopflow.dto.request.CartRequest;
import com.shopflow.dto.response.CartResponse;
import com.shopflow.entity.*;
import com.shopflow.exception.BusinessException;
import com.shopflow.repository.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.*;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CartServiceTest {

    @Mock CartRepository cartRepository;
    @Mock CartItemRepository cartItemRepository;
    @Mock ProductRepository productRepository;
    @Mock ProductVariantRepository variantRepository;
    @Mock CouponRepository couponRepository;

    @InjectMocks CartService cartService;

    private User customer;
    private Cart cart;
    private Product product;

    @BeforeEach
    void setUp() {
        customer = User.builder().id(1L).email("test@test.com")
                .role(User.Role.CUSTOMER).actif(true).build();
        cart = Cart.builder().id(1L).customer(customer).build();
        product = Product.builder().id(1L).nom("Test Product")
                .prix(BigDecimal.valueOf(100)).stock(10).actif(true)
                .nombreVentes(0).build();
    }

    @Test
    @DisplayName("getCart - doit retourner le panier existant")
    void getCart_shouldReturnExistingCart() {
        when(cartRepository.findByCustomerId(1L)).thenReturn(Optional.of(cart));
        CartResponse response = cartService.getCart(1L);
        assertThat(response).isNotNull();
        assertThat(response.getLignes()).isEmpty();
        assertThat(response.getTotalTTC()).isEqualByComparingTo(BigDecimal.ZERO);
    }

    @Test
    @DisplayName("addItem - doit ajouter un article au panier")
    void addItem_shouldAddItemToCart() {
        when(cartRepository.findByCustomerId(1L)).thenReturn(Optional.of(cart));
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));
        when(cartRepository.save(any())).thenReturn(cart);

        CartRequest.AddItem request = new CartRequest.AddItem();
        request.setProductId(1L);
        request.setQuantite(2);

        CartResponse response = cartService.addItem(1L, request);
        assertThat(response).isNotNull();
        verify(cartRepository, times(1)).save(any(Cart.class));
    }

    @Test
    @DisplayName("addItem - doit lever BusinessException si stock insuffisant")
    void addItem_shouldThrowWhenInsufficientStock() {
        product.setStock(1);
        when(cartRepository.findByCustomerId(1L)).thenReturn(Optional.of(cart));
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));

        CartRequest.AddItem request = new CartRequest.AddItem();
        request.setProductId(1L);
        request.setQuantite(5);

        assertThatThrownBy(() -> cartService.addItem(1L, request))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("Stock insuffisant");
    }

    @Test
    @DisplayName("addItem - doit lever BusinessException si produit inactif")
    void addItem_shouldThrowWhenProductInactive() {
        product.setActif(false);
        when(cartRepository.findByCustomerId(1L)).thenReturn(Optional.of(cart));
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));

        CartRequest.AddItem request = new CartRequest.AddItem();
        request.setProductId(1L);
        request.setQuantite(1);

        assertThatThrownBy(() -> cartService.addItem(1L, request))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("disponible");
    }

    @Test
    @DisplayName("applyCoupon - doit appliquer un coupon valide")
    void applyCoupon_shouldApplyValidCoupon() {
        Coupon coupon = Coupon.builder().id(1L).code("TEST10")
                .type(Coupon.CouponType.PERCENT).valeur(BigDecimal.valueOf(10))
                .actif(true).usagesActuels(0).build();

        when(cartRepository.findByCustomerId(1L)).thenReturn(Optional.of(cart));
        when(couponRepository.findByCode("TEST10")).thenReturn(Optional.of(coupon));
        when(cartRepository.save(any())).thenReturn(cart);

        CartRequest.ApplyCoupon request = new CartRequest.ApplyCoupon();
        request.setCode("TEST10");

        cartService.applyCoupon(1L, request);
        verify(cartRepository).save(any(Cart.class));
    }

    @Test
    @DisplayName("applyCoupon - doit lever BusinessException pour coupon invalide")
    void applyCoupon_shouldThrowForInvalidCoupon() {
        when(cartRepository.findByCustomerId(1L)).thenReturn(Optional.of(cart));
        when(couponRepository.findByCode("INVALID")).thenReturn(Optional.empty());

        CartRequest.ApplyCoupon request = new CartRequest.ApplyCoupon();
        request.setCode("INVALID");

        assertThatThrownBy(() -> cartService.applyCoupon(1L, request))
                .isInstanceOf(BusinessException.class);
    }
}
