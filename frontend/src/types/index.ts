// ===== Auth =====
export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  userId: number;
  email: string;
  prenom: string;
  nom: string;
  role: 'ADMIN' | 'SELLER' | 'CUSTOMER';
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

// ===== Product =====
export interface Category {
  id: number;
  nom: string;
  description?: string;
  parentId?: number;
  sousCategories?: Category[];
}

export interface CategoryPayload {
  nom: string;
  description?: string;
  parentId?: number | null;
}

export interface ProductVariant {
  id: number;
  attribut: string;
  valeur: string;
  stockSupplementaire: number;
  prixDelta: number;
}

export interface Product {
  id: number;
  sellerId: number;
  sellerNom: string;
  nomBoutique?: string;
  nom: string;
  description?: string;
  prix: number;
  prixPromo?: number;
  stock: number;
  actif: boolean;
  enPromotion: boolean;
  pourcentageRemise?: number;
  dateCreation: string;
  nombreVentes: number;
  noteMoyenne?: number;
  categories: Category[];
  images: string[];
  variantes: ProductVariant[];
}

export interface ProductPayload {
  nom: string;
  description?: string;
  prix: number;
  prixPromo?: number | null;
  stock: number;
  categoryIds?: number[];
  images?: string[];
  actif?: boolean;
}

export interface ProductVariantPayload {
  attribut: string;
  valeur: string;
  stockSupplementaire: number;
  prixDelta?: number;
}

// ===== Cart =====
export interface CartItem {
  id: number;
  productId: number;
  productNom: string;
  productImage?: string;
  prixUnitaire: number;
  variantId?: number;
  variantLabel?: string;
  quantite: number;
  stockDisponible: number;
  sousTotal: number;
}

export interface Cart {
  id: number;
  lignes: CartItem[];
  sousTotal: number;
  fraisLivraison: number;
  remiseCoupon: number;
  totalTTC: number;
  codeCoupon?: string;
  dateModification: string;
}

// ===== Order =====
export type OrderStatus = 'PENDING' | 'PAID' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'REFUNDED';

export interface OrderItem {
  id: number;
  productId: number;
  productNom: string;
  productImage?: string;
  variantId?: number;
  variantLabel?: string;
  quantite: number;
  prixUnitaire: number;
  sousTotal: number;
}

export interface Address {
  id: number;
  rue: string;
  ville: string;
  codePostal: string;
  pays: string;
  principal: boolean;
}

export interface User {
  id: number;
  email: string;
  prenom: string;
  nom: string;
  role: 'ADMIN' | 'SELLER' | 'CUSTOMER';
  actif: boolean;
  dateCreation: string;
}

export interface Order {
  id: number;
  numeroCommande: string;
  statut: OrderStatus;
  customerId: number;
  customerNom: string;
  adresseLivraison?: Address;
  sousTotal: number;
  fraisLivraison: number;
  remiseCoupon?: number;
  totalTTC: number;
  codeCouponApplique?: string;
  dateCommande: string;
  isNew: boolean;
  lignes: OrderItem[];
}

// ===== Review =====
export interface Review {
  id: number;
  customerId: number;
  customerNom: string;
  productId: number;
  productNom: string;
  note: number;
  commentaire?: string;
  dateCreation: string;
  approuve: boolean;
}

// ===== Dashboard =====
export interface AdminDashboard {
  chiffreAffairesGlobal: number;
  nombreCommandesTotal: number;
  nombreCommandesEnAttente: number;
  nombreUtilisateurs: number;
  nombreProduits: number;
  topProduits: Product[];
  commandesRecentes: Order[];
}

export interface SellerDashboard {
  revenus: number;
  commandesEnAttente: number;
  commandesEnCours: number;
  produitsActifs: number;
  alertesStockFaible: number;
  commandesRecentes: Order[];
}
