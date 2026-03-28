package com.shopflow.config;

import com.shopflow.entity.*;
import com.shopflow.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Configuration
@RequiredArgsConstructor
@Slf4j
public class DataInitializer {

    private final PasswordEncoder passwordEncoder;

    @Bean
    CommandLineRunner initData(
            UserRepository userRepo,
            SellerProfileRepository sellerProfileRepo,
            CategoryRepository categoryRepo,
            ProductRepository productRepo,
            CartRepository cartRepo,
            CouponRepository couponRepo,
            AddressRepository addressRepo) {

        return args -> {
            if (userRepo.count() > 0) return;
            log.info("=== Initialisation des données de démonstration ShopFlow ===");

            // =========================================================
            // === ADMIN ===
            // =========================================================
            User admin = userRepo.save(User.builder()
                    .email("admin@gmail.com")
                    .motDePasse(passwordEncoder.encode("azerty12"))
                    .prenom("Mohamed")
                    .nom("Abdourahamane")
                    .role(User.Role.ADMIN)
                    .actif(true)
                    .build());

            // =========================================================
            // === SELLERS ===
            // =========================================================

            // --- Vendeur 1 : Kassua.net (Électronique) ---
            User seller1 = userRepo.save(User.builder()
                    .email("vendeur1@gmail.com")
                    .motDePasse(passwordEncoder.encode("azerty12"))
                    .prenom("Hachim")
                    .nom("Dan-kassua")
                    .role(User.Role.SELLER)
                    .actif(true)
                    .build());

            SellerProfile sp1 = sellerProfileRepo.save(SellerProfile.builder()
                    .user(seller1)
                    .nomBoutique("Kassua.net")
                    .description("Boutique spécialisée en électronique et accessoires")
                    .logo("https://tech-store.tn/wp-content/uploads/2023/09/logo-techstore-01-1024x287.webp")
                    .note(4.7)
                    .build());

            // --- Vendeur 2 : Maychago.net (Mode) ---
            User seller2 = userRepo.save(User.builder()
                    .email("vendeur2@gmail.com")
                    .motDePasse(passwordEncoder.encode("azerty12"))
                    .prenom("Mamane Sani")
                    .nom("Maychago")
                    .role(User.Role.SELLER)
                    .actif(true)
                    .build());

            sellerProfileRepo.save(SellerProfile.builder()
                    .user(seller2)
                    .nomBoutique("Maychago.net")
                    .description("Mode tendance pour hommes et femmes")
                    .logo("https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/ClothingReadyWear.jpg/500px-ClothingReadyWear.jpg")
                    .note(4.9)
                    .build());

            // =========================================================
            // === CUSTOMERS ===
            // =========================================================
            User customer1 = userRepo.save(User.builder()
                    .email("client@gmail.com")
                    .motDePasse(passwordEncoder.encode("azerty12"))
                    .prenom("Ben Arfa")
                    .nom("Balla")
                    .role(User.Role.CUSTOMER)
                    .actif(true)
                    .build());

            addressRepo.save(Address.builder()
                    .user(customer1)
                    .rue("45 Avenue Habib Bourguiba")
                    .ville("Tunis")
                    .codePostal("1001")
                    .pays("Tunisie")
                    .principal(true)
                    .build());

            cartRepo.save(Cart.builder().customer(customer1).build());

            User customer2 = userRepo.save(User.builder()
                    .email("client2@gmail.com")
                    .motDePasse(passwordEncoder.encode("azerty12"))
                    .prenom("Sana")
                    .nom("Mrabet")
                    .role(User.Role.CUSTOMER)
                    .actif(true)
                    .build());

            addressRepo.save(Address.builder()
                    .user(customer2)
                    .rue("8 Rue Ibn Khaldoun")
                    .ville("Sfax")
                    .codePostal("3000")
                    .pays("Tunisie")
                    .principal(true)
                    .build());

            cartRepo.save(Cart.builder().customer(customer2).build());

            // =========================================================
            // === CATEGORIES ===
            // =========================================================
            Category electronics = categoryRepo.save(Category.builder()
                    .nom("Électronique")
                    .description("Appareils électroniques et tech")
                    .build());
            Category phones = categoryRepo.save(Category.builder()
                    .nom("Téléphones")
                    .description("Smartphones et accessoires")
                    .parent(electronics)
                    .build());
            Category laptops = categoryRepo.save(Category.builder()
                    .nom("Ordinateurs")
                    .description("Laptops et PC")
                    .parent(electronics)
                    .build());
            Category audio = categoryRepo.save(Category.builder()
                    .nom("Audio")
                    .description("Casques, écouteurs et enceintes")
                    .parent(electronics)
                    .build());

            Category fashion = categoryRepo.save(Category.builder()
                    .nom("Mode")
                    .description("Vêtements et accessoires")
                    .build());
            Category menFashion = categoryRepo.save(Category.builder()
                    .nom("Homme")
                    .description("Mode homme")
                    .parent(fashion)
                    .build());
            Category womenFashion = categoryRepo.save(Category.builder()
                    .nom("Femme")
                    .description("Mode femme")
                    .parent(fashion)
                    .build());

            Category home = categoryRepo.save(Category.builder()
                    .nom("Maison")
                    .description("Décoration et mobilier")
                    .build());

            // =========================================================
            // === PRODUCTS — Kassua.net (Électronique) ===
            // =========================================================

            // --- iPhone 15 Pro ---
            Product p1 = productRepo.save(Product.builder()
                    .seller(seller1)
                    .nom("iPhone 15 Pro")
                    .description("Le dernier iPhone avec puce A17 Pro, appareil photo 48MP et Dynamic Island. Châssis en titane ultra-résistant, USB-C, et Action Button personnalisable.")
                    .prix(BigDecimal.valueOf(3599.00))
                    .prixPromo(BigDecimal.valueOf(3199.00))
                    .stock(25)
                    .actif(true)
                    .nombreVentes(120)
                    .categories(Set.of(electronics, phones))
                    .images(List.of(
                            "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-1inch-bluetitanium?wid=800&hei=800&fmt=jpeg&qlt=90",
                            "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-1inch-naturaltitanium?wid=800&hei=800&fmt=jpeg&qlt=90"
                    ))
                    .build());

            // --- Samsung Galaxy S24 Ultra ---
            Product p2 = productRepo.save(Product.builder()
                    .seller(seller1)
                    .nom("Samsung Galaxy S24 Ultra")
                    .description("Flagship Samsung avec S Pen intégré, écran 6.8\" Dynamic AMOLED 120Hz, zoom optique 100x et batterie 5000mAh. Intelligence artificielle embarquée.")
                    .prix(BigDecimal.valueOf(3299.00))
                    .stock(18)
                    .actif(true)
                    .nombreVentes(87)
                    .categories(Set.of(electronics, phones))
                    .images(List.of(
                            "https://images.samsung.com/is/image/samsung/p6pim/levant/2401/gallery/levant-galaxy-s24-ultra-s928-sm-s928bzageub-thumb-539171031?$650_519_PNG$",
                            "https://images.samsung.com/is/image/samsung/p6pim/levant/2401/gallery/levant-galaxy-s24-ultra-s928-sm-s928bzageub-thumb-539171032?$650_519_PNG$"
                    ))
                    .build());

            // --- MacBook Pro 14" M3 ---
            Product p3 = productRepo.save(Product.builder()
                    .seller(seller1)
                    .nom("MacBook Pro 14\" M3")
                    .description("Puissance professionnelle avec puce M3, écran Liquid Retina XDR 14.2\", 18h d'autonomie, 18 Go de RAM unifiée et 512 Go SSD.")
                    .prix(BigDecimal.valueOf(7499.00))
                    .prixPromo(BigDecimal.valueOf(6999.00))
                    .stock(10)
                    .actif(true)
                    .nombreVentes(45)
                    .categories(Set.of(electronics, laptops))
                    .images(List.of(
                            "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/mbp14-m3-pro-max-spaceb-select-202310?wid=800&hei=800&fmt=jpeg&qlt=90",
                            "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/mbp14-m3-pro-max-silver-select-202310?wid=800&hei=800&fmt=jpeg&qlt=90"
                    ))
                    .build());

            // --- Dell XPS 15 ---
            Product p4 = productRepo.save(Product.builder()
                    .seller(seller1)
                    .nom("Dell XPS 15 OLED")
                    .description("Laptop premium avec écran OLED 4K tactile, Intel Core i7-13700H, 32 Go DDR5, 1 To NVMe SSD et NVIDIA RTX 4060. Idéal pour les créatifs.")
                    .prix(BigDecimal.valueOf(4299.00))
                    .stock(8)
                    .actif(true)
                    .nombreVentes(32)
                    .categories(Set.of(electronics, laptops))
                    .images(List.of(
                            "https://i.dell.com/is/image/DellContent/content/dam/ss2/product-images/dell-client-products/notebooks/xps-notebooks/xps-15-9530/media-gallery/gray/notebook-xps-15-9530-gray-gallery-3.psd?fmt=png-alpha&wid=800",
                            "https://i.dell.com/is/image/DellContent/content/dam/ss2/product-images/dell-client-products/notebooks/xps-notebooks/xps-15-9530/media-gallery/gray/notebook-xps-15-9530-gray-gallery-4.psd?fmt=png-alpha&wid=800"
                    ))
                    .build());

            // --- AirPods Pro 2 ---
            Product p7 = productRepo.save(Product.builder()
                    .seller(seller1)
                    .nom("AirPods Pro 2ème génération")
                    .description("Réduction de bruit active 2x plus puissante, audio spatial adaptatif, puce H2, boîtier MagSafe avec haut-parleur intégré. Autonomie 30h avec le boîtier.")
                    .prix(BigDecimal.valueOf(999.00))
                    .prixPromo(BigDecimal.valueOf(849.00))
                    .stock(40)
                    .actif(true)
                    .nombreVentes(250)
                    .categories(Set.of(electronics, audio))
                    .images(List.of(
                            "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/MQD83?wid=800&hei=800&fmt=jpeg&qlt=90",
                            "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/airpods-pro-2-hero-select-202409?wid=800&hei=800&fmt=jpeg&qlt=90"
                    ))
                    .build());

            // --- Sony WH-1000XM5 ---
            Product p9 = productRepo.save(Product.builder()
                    .seller(seller1)
                    .nom("Sony WH-1000XM5")
                    .description("Casque sans fil à réduction de bruit leader du marché. 30h d'autonomie, 8 micros, appel multipoint et son Hi-Res certifié. Confort premium pour toute la journée.")
                    .prix(BigDecimal.valueOf(899.00))
                    .prixPromo(BigDecimal.valueOf(749.00))
                    .stock(22)
                    .actif(true)
                    .nombreVentes(180)
                    .categories(Set.of(electronics, audio))
                    .images(List.of(
                            "https://www.sony.com/image/5d02da5df552836db894cead8a68f5f3?fmt=png-alpha&wid=800",
                            "https://www.sony.com/image/0e5566e9e3527e1fe09c36ce2741f87e?fmt=png-alpha&wid=800"
                    ))
                    .build());

            // =========================================================
            // === PRODUCTS — Maychago.net (Mode) ===
            // =========================================================

            // --- Veste en cuir homme ---
            Product p5 = productRepo.save(Product.builder()
                    .seller(seller2)
                    .nom("Veste en cuir homme")
                    .description("Veste en cuir véritable pleine fleur, coupe slim moderne. Doublure intérieure en soie, fermeture YKK. Disponible en noir et marron. Fabriquée au Maroc.")
                    .prix(BigDecimal.valueOf(450.00))
                    .prixPromo(BigDecimal.valueOf(349.00))
                    .stock(30)
                    .actif(true)
                    .nombreVentes(200)
                    .categories(Set.of(fashion, menFashion))
                    .images(List.of(
                            "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=80",
                            "https://images.unsplash.com/photo-1520975954732-35dd22299614?w=800&q=80"
                    ))
                    .build());

            // --- Robe d'été fleurie ---
            Product p6 = productRepo.save(Product.builder()
                    .seller(seller2)
                    .nom("Robe d'été fleurie")
                    .description("Robe légère et élégante, parfaite pour l'été tunisien. 100% coton bio certifié GOTS, impression florale exclusivement réalisée à l'eau. Coupe fluide et respirante.")
                    .prix(BigDecimal.valueOf(189.00))
                    .stock(50)
                    .actif(true)
                    .nombreVentes(315)
                    .categories(Set.of(fashion, womenFashion))
                    .images(List.of(
                            "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&q=80",
                            "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&q=80"
                    ))
                    .build());

            // --- Canapé moderne 3 places ---
            Product p8 = productRepo.save(Product.builder()
                    .seller(seller2)
                    .nom("Canapé scandinave 3 places")
                    .description("Canapé en tissu velours côtelé doux, pieds en bois de hêtre massif, design scandinave épuré. Disponible en vert sauge, bleu canard et gris anthracite. Livraison et montage inclus.")
                    .prix(BigDecimal.valueOf(2199.00))
                    .prixPromo(BigDecimal.valueOf(1799.00))
                    .stock(5)
                    .actif(true)
                    .nombreVentes(12)
                    .categories(Set.of(home))
                    .images(List.of(
                            "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80",
                            "https://images.unsplash.com/photo-1567016376408-0226e4d0c1ea?w=800&q=80"
                    ))
                    .build());

            // --- Sneakers homme ---
            Product p10 = productRepo.save(Product.builder()
                    .seller(seller2)
                    .nom("Sneakers homme Urban Runner")
                    .description("Sneakers tendance au look urbain chic. Semelle EVA ultra-légère, tige en mesh respirant, renfort cuir au talon. Parfaites pour le quotidien et les sorties casual.")
                    .prix(BigDecimal.valueOf(249.00))
                    .prixPromo(BigDecimal.valueOf(199.00))
                    .stock(35)
                    .actif(true)
                    .nombreVentes(145)
                    .categories(Set.of(fashion, menFashion))
                    .images(List.of(
                            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80",
                            "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&q=80"
                    ))
                    .build());

            // =========================================================
            // === VARIANTES ===
            // =========================================================

            // Variantes veste cuir
            p5.getVariantes().addAll(List.of(
                    ProductVariant.builder().product(p5).attribut("Taille").valeur("S").stockSupplementaire(5).prixDelta(BigDecimal.ZERO).build(),
                    ProductVariant.builder().product(p5).attribut("Taille").valeur("M").stockSupplementaire(10).prixDelta(BigDecimal.ZERO).build(),
                    ProductVariant.builder().product(p5).attribut("Taille").valeur("L").stockSupplementaire(10).prixDelta(BigDecimal.ZERO).build(),
                    ProductVariant.builder().product(p5).attribut("Taille").valeur("XL").stockSupplementaire(5).prixDelta(BigDecimal.valueOf(20)).build(),
                    ProductVariant.builder().product(p5).attribut("Couleur").valeur("Noir").stockSupplementaire(15).prixDelta(BigDecimal.ZERO).build(),
                    ProductVariant.builder().product(p5).attribut("Couleur").valeur("Marron").stockSupplementaire(15).prixDelta(BigDecimal.ZERO).build()
            ));
            productRepo.save(p5);

            // Variantes robe d'été
            p6.getVariantes().addAll(List.of(
                    ProductVariant.builder().product(p6).attribut("Taille").valeur("XS").stockSupplementaire(8).prixDelta(BigDecimal.ZERO).build(),
                    ProductVariant.builder().product(p6).attribut("Taille").valeur("S").stockSupplementaire(15).prixDelta(BigDecimal.ZERO).build(),
                    ProductVariant.builder().product(p6).attribut("Taille").valeur("M").stockSupplementaire(20).prixDelta(BigDecimal.ZERO).build(),
                    ProductVariant.builder().product(p6).attribut("Taille").valeur("L").stockSupplementaire(7).prixDelta(BigDecimal.ZERO).build()
            ));
            productRepo.save(p6);

            // Variantes sneakers
            p10.getVariantes().addAll(List.of(
                    ProductVariant.builder().product(p10).attribut("Pointure").valeur("40").stockSupplementaire(5).prixDelta(BigDecimal.ZERO).build(),
                    ProductVariant.builder().product(p10).attribut("Pointure").valeur("41").stockSupplementaire(8).prixDelta(BigDecimal.ZERO).build(),
                    ProductVariant.builder().product(p10).attribut("Pointure").valeur("42").stockSupplementaire(10).prixDelta(BigDecimal.ZERO).build(),
                    ProductVariant.builder().product(p10).attribut("Pointure").valeur("43").stockSupplementaire(7).prixDelta(BigDecimal.ZERO).build(),
                    ProductVariant.builder().product(p10).attribut("Pointure").valeur("44").stockSupplementaire(5).prixDelta(BigDecimal.ZERO).build()
            ));
            productRepo.save(p10);

            // =========================================================
            // === COUPONS ===
            // =========================================================
            couponRepo.save(Coupon.builder()
                    .code("BIENVENUE10")
                    .type(Coupon.CouponType.PERCENT)
                    .valeur(BigDecimal.valueOf(10))
                    .dateExpiration(LocalDateTime.now().plusMonths(6))
                    .usagesMax(100)
                    .actif(true)
                    .build());

            couponRepo.save(Coupon.builder()
                    .code("REMISE50")
                    .type(Coupon.CouponType.FIXED)
                    .valeur(BigDecimal.valueOf(50))
                    .dateExpiration(LocalDateTime.now().plusMonths(3))
                    .usagesMax(50)
                    .actif(true)
                    .build());

            couponRepo.save(Coupon.builder()
                    .code("SOLDES25")
                    .type(Coupon.CouponType.PERCENT)
                    .valeur(BigDecimal.valueOf(25))
                    .dateExpiration(LocalDateTime.now().plusDays(30))
                    .usagesMax(200)
                    .actif(true)
                    .build());

            couponRepo.save(Coupon.builder()
                    .code("KASSUA15")
                    .type(Coupon.CouponType.PERCENT)
                    .valeur(BigDecimal.valueOf(15))
                    .dateExpiration(LocalDateTime.now().plusMonths(2))
                    .usagesMax(75)
                    .actif(true)
                    .build());

            log.info("=== ✅ Données initialisées avec succès ===");
            log.info("👤 Admin     : admin@gmail.com      / azerty12");
            log.info("🛒 Client 1  : client@gmail.com     / azerty12");
            log.info("🛒 Client 2  : client2@gmail.com    / azerty12");
            log.info("🏪 Vendeur 1 : vendeur1@gmail.com   / azerty12  → Kassua.net");
            log.info("🏪 Vendeur 2 : vendeur2@gmail.com   / azerty12  → Maychago.net");
            log.info("🏷️  Coupons  : BIENVENUE10 | REMISE50 | SOLDES25 | KASSUA15");
        };
    }
}