# ShopFlow — Système de Gestion d'une Boutique en Ligne

Plateforme e-commerce complète développée avec **Spring Boot 3** (backend) et **Next.js 14** (frontend).

---

## ⚙️ Prérequis

| Outil | Version minimale |
|-------|-----------------|
| Java  | 17 ou 21 LTS    |
| Maven | 3.9+            |
| Node.js | 18+           |
| npm   | 9+              |

---

## 🚀 Lancement du Backend

```bash
cd backend
mvn spring-boot:run
```

L'API démarre sur **http://localhost:8080**

- Swagger UI : http://localhost:8080/swagger-ui
- H2 Console : http://localhost:8080/h2-console  
  - JDBC URL : `jdbc:h2:mem:shopflowdb`
  - Username : `sa` / Password : *(vide)*

### Configuration PostgreSQL (production)

Modifier `src/main/resources/application.properties` :

```properties
# Commenter H2 et décommenter PostgreSQL
spring.datasource.url=jdbc:postgresql://localhost:5432/shopflow
spring.datasource.driver-class-name=org.postgresql.Driver
spring.datasource.username=shopflow_user
spring.datasource.password=shopflow_pass
spring.jpa.hibernate.ddl-auto=update
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect
```

---

## 🎨 Lancement du Frontend

```bash
cd frontend
npm install
npm run dev
```

L'application démarre sur **http://localhost:3000**

---

## 👥 Comptes de démonstration

| Rôle    | Email                      | Mot de passe  |
|---------|----------------------------|---------------|
| Admin   | admin@shopflow.com         | Admin1234!    |
| Vendeur | vendeur1@shopflow.com      | Seller1234!   |
| Vendeur | vendeur2@shopflow.com      | Seller1234!   |
| Client  | client@shopflow.com        | Client1234!   |
| Client  | client2@shopflow.com       | Client1234!   |

---

## 🎟️ Codes promo disponibles

| Code         | Type       | Valeur |
|--------------|------------|--------|
| BIENVENUE10  | Pourcentage| 10%    |
| REMISE50     | Fixe       | 50 DT  |
| SOLDES25     | Pourcentage| 25%    |

---

## 📋 Endpoints API principaux

### Authentification
```
POST /api/auth/register   — Inscription
POST /api/auth/login      — Connexion
POST /api/auth/refresh    — Refresh token
POST /api/auth/logout     — Déconnexion
```

### Produits
```
GET    /api/products                    — Liste paginée
GET    /api/products/{id}               — Détail
GET    /api/products/search?q=          — Recherche
GET    /api/products/top-selling        — Top ventes
POST   /api/products                    — Créer (SELLER/ADMIN)
PUT    /api/products/{id}               — Modifier
DELETE /api/products/{id}               — Désactiver
```

### Panier
```
GET    /api/cart               — Mon panier
POST   /api/cart/items         — Ajouter article
PUT    /api/cart/items/{id}    — Modifier quantité
DELETE /api/cart/items/{id}    — Retirer article
POST   /api/cart/coupon        — Appliquer coupon
DELETE /api/cart/coupon        — Retirer coupon
```

### Commandes
```
POST /api/orders               — Passer commande
GET  /api/orders/my            — Mes commandes
GET  /api/orders/{id}          — Détail commande
PUT  /api/orders/{id}/status   — Changer statut
PUT  /api/orders/{id}/cancel   — Annuler
GET  /api/orders               — Toutes (ADMIN)
```

### Dashboard
```
GET /api/dashboard/admin    — Stats admin
GET /api/dashboard/seller   — Stats vendeur
```

---

## 🏗️ Architecture

```
backend/
├── src/main/java/com/shopflow/
│   ├── config/          # SecurityConfig, OpenApiConfig, DataInitializer
│   ├── controller/      # 8 controllers REST
│   ├── dto/             # Request & Response DTOs
│   │   ├── request/
│   │   └── response/
│   ├── entity/          # 12 entités JPA
│   ├── exception/       # GlobalExceptionHandler + custom exceptions
│   ├── repository/      # 11 repositories Spring Data JPA
│   ├── security/        # JWT filter, UserDetails, JwtUtil
│   └── service/         # 9 services métier
└── src/test/            # Tests JUnit/Mockito

frontend/
└── src/
    ├── app/             # Pages Next.js (App Router)
    │   ├── page.tsx          # Accueil
    │   ├── catalogue/        # Catalogue avec filtres
    │   ├── produit/[id]/     # Fiche produit
    │   ├── panier/           # Panier
    │   ├── commandes/        # Mes commandes + checkout
    │   ├── auth/             # Login / Register
    │   ├── dashboard/        # Espace vendeur
    │   └── admin/            # Espace admin
    ├── components/      # Composants réutilisables
    │   ├── layout/      # Navbar, QueryProvider
    │   ├── product/     # ProductCard
    │   └── ui/          # OrderStatusBadge, RatingStars, Skeleton
    ├── hooks/           # Zustand stores (auth, cart)
    ├── lib/             # API Axios avec intercepteurs JWT
    └── types/           # TypeScript types
```

---

## 🧪 Lancer les tests

```bash
cd backend
mvn test
```

Tests couverts :
- `CartServiceTest` — 5 tests
- `OrderServiceTest` — 6 tests

---

## 📦 Construction pour la production

```bash
# Backend
cd backend && mvn clean package -DskipTests
java -jar target/shopflow-backend-1.0.0.jar

# Frontend
cd frontend && npm run build && npm start
```
