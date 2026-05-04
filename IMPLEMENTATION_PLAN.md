# Implementation Plan - Product & Purchase System

## Requirements Summary

### 1. Admin Panel - Product Management
- ✅ Fix photo upload functionality
- ✅ Make product edit use modal (like user edit)
- ✅ Change currency to TND (Tunisian Dinar)

### 2. Product Review System
- [ ] Add review/rating model (backend)
- [ ] Create review service
- [ ] Display real reviews under products
- [ ] Allow users to add reviews

### 3. Client Dashboard - Purchase Flow
- [ ] "Acquérir un produit" → Show catalog
- [ ] Implement "Buy" button in catalog
- [ ] Save purchase with user info, date, etc.
- [ ] Track purchases in database

### 4. Return Creation
- [ ] Add "Créer un retour" button in "Voir mes produits"
- [ ] Only allow returns for purchased products
- [ ] Link returns to purchases

## Database Models Needed

### Purchase/Order Model
```java
@Entity
public class Purchase {
    @Id
    @GeneratedValue
    private Long id;
    
    @ManyToOne
    private User user;
    
    @ManyToOne
    private Product product;
    
    private LocalDateTime purchaseDate;
    private String serialNumber;
    private BigDecimal pricePaid;
    private String status; // ACTIVE, RETURNED, etc.
}
```

### Review Model
```java
@Entity
public class ProductReview {
    @Id
    @GeneratedValue
    private Long id;
    
    @ManyToOne
    private User user;
    
    @ManyToOne
    private Product product;
    
    private Integer rating; // 1-5
    private String comment;
    private LocalDateTime reviewDate;
}
```

## Implementation Order
1. Fix admin panel issues (photo upload, modal, TND)
2. Create backend models and services
3. Update client dashboard catalog display
4. Implement purchase flow
5. Add review system
6. Update return creation to check purchases

## Files to Modify
- Admin Panel: `admin-panel.component.ts`
- Client Dashboard: `dashboard.ts`
- Product Catalog: `product-catalog.component.ts`
- Backend: New controllers, services, repositories
