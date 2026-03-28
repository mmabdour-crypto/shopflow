package com.shopflow.service;

import com.shopflow.dto.request.OrderRequest;
import com.shopflow.dto.response.OrderResponse;
import com.shopflow.entity.*;
import com.shopflow.entity.Order;
import com.shopflow.entity.Order.OrderStatus;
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
class OrderServiceTest {

    @Mock OrderRepository orderRepository;
    @Mock CartRepository cartRepository;
    @Mock AddressRepository addressRepository;
    @Mock ProductRepository productRepository;
    @Mock ProductVariantRepository variantRepository;
    @Mock CouponRepository couponRepository;

    @InjectMocks OrderService orderService;

    private User customer;
    private Cart cart;
    private Product product;
    private Address address;

    @BeforeEach
    void setUp() {
        customer = User.builder().id(1L).email("client@test.com").role(User.Role.CUSTOMER).actif(true).build();
        address = Address.builder().id(1L).user(customer).rue("12 Rue Test").ville("Tunis")
                .codePostal("1000").pays("Tunisie").principal(true).build();
        product = Product.builder().id(1L).nom("Produit Test").prix(BigDecimal.valueOf(200))
                .stock(10).actif(true).nombreVentes(0).seller(customer).build();

        CartItem item = CartItem.builder().id(1L).product(product).quantite(2).build();
        cart = Cart.builder().id(1L).customer(customer).lignes(new ArrayList<>(List.of(item))).build();
    }

    @Test
    @DisplayName("placeOrder - doit créer une commande depuis le panier")
    void placeOrder_shouldCreateOrder() {
        when(cartRepository.findByCustomerId(1L)).thenReturn(Optional.of(cart));
        when(addressRepository.findById(1L)).thenReturn(Optional.of(address));
        when(orderRepository.save(any())).thenAnswer(inv -> {
            Order o = inv.getArgument(0);
            o.setId(1L);
            return o;
        });
        when(productRepository.save(any())).thenReturn(product);

        OrderRequest.PlaceOrder request = new OrderRequest.PlaceOrder();
        request.setAddressId(1L);

        OrderResponse response = orderService.placeOrder(1L, request);

        assertThat(response).isNotNull();
        assertThat(response.getStatut()).isEqualTo(OrderStatus.PENDING);
        assertThat(response.getSousTotal()).isEqualByComparingTo(BigDecimal.valueOf(400));
        verify(orderRepository).save(any(Order.class));
        verify(cartRepository).save(any(Cart.class));
    }

    @Test
    @DisplayName("placeOrder - doit lever BusinessException si panier vide")
    void placeOrder_shouldThrowWhenCartEmpty() {
        cart.getLignes().clear();
        when(cartRepository.findByCustomerId(1L)).thenReturn(Optional.of(cart));

        OrderRequest.PlaceOrder request = new OrderRequest.PlaceOrder();
        request.setAddressId(1L);

        assertThatThrownBy(() -> orderService.placeOrder(1L, request))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("vide");
    }

    @Test
    @DisplayName("placeOrder - doit lever BusinessException si stock insuffisant")
    void placeOrder_shouldThrowWhenInsufficientStock() {
        product.setStock(1);
        when(cartRepository.findByCustomerId(1L)).thenReturn(Optional.of(cart));
        when(addressRepository.findById(1L)).thenReturn(Optional.of(address));

        OrderRequest.PlaceOrder request = new OrderRequest.PlaceOrder();
        request.setAddressId(1L);

        assertThatThrownBy(() -> orderService.placeOrder(1L, request))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("Stock insuffisant");
    }

    @Test
    @DisplayName("cancel - doit annuler une commande PENDING")
    void cancel_shouldCancelPendingOrder() {
        Order order = Order.builder().id(1L).customer(customer).statut(OrderStatus.PENDING)
                .numeroCommande("ORD-2024-00001").sousTotal(BigDecimal.valueOf(400))
                .fraisLivraison(BigDecimal.valueOf(5.99)).totalTTC(BigDecimal.valueOf(405.99))
                .lignes(new ArrayList<>()).build();

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any())).thenReturn(order);

        OrderResponse response = orderService.cancel(1L, 1L);
        assertThat(response.getStatut()).isEqualTo(OrderStatus.CANCELLED);
    }

    @Test
    @DisplayName("cancel - doit lever BusinessException si commande DELIVERED")
    void cancel_shouldThrowWhenOrderDelivered() {
        Order order = Order.builder().id(1L).customer(customer).statut(OrderStatus.DELIVERED)
                .lignes(new ArrayList<>()).build();
        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> orderService.cancel(1L, 1L))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("annulée");
    }

    @Test
    @DisplayName("updateStatus - transition valide PENDING -> PAID")
    void updateStatus_validTransition() {
        Order order = Order.builder().id(1L).customer(customer).statut(OrderStatus.PENDING)
                .numeroCommande("ORD-2024-00001").sousTotal(BigDecimal.valueOf(100))
                .fraisLivraison(BigDecimal.valueOf(5.99)).totalTTC(BigDecimal.valueOf(105.99))
                .lignes(new ArrayList<>()).build();

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        OrderRequest.UpdateStatus req = new OrderRequest.UpdateStatus();
        req.setStatut("PAID");

        OrderResponse response = orderService.updateStatus(1L, req, "ROLE_ADMIN");
        assertThat(response.getStatut()).isEqualTo(OrderStatus.PAID);
    }

    @Test
    @DisplayName("updateStatus - transition invalide doit lever BusinessException")
    void updateStatus_invalidTransition() {
        Order order = Order.builder().id(1L).customer(customer).statut(OrderStatus.DELIVERED)
                .lignes(new ArrayList<>()).build();
        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));

        OrderRequest.UpdateStatus req = new OrderRequest.UpdateStatus();
        req.setStatut("PENDING");

        assertThatThrownBy(() -> orderService.updateStatus(1L, req, "ROLE_ADMIN"))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("Transition");
    }
}
