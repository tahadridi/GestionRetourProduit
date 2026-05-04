# Complete Implementation Guide

## Overview
This guide covers implementing a complete e-commerce purchase and review system with the following features:
1. Product photo upload in admin panel
2. Product edit modal (like user edit)
3. TND currency throughout
4. Real product reviews
5. Client purchase flow from catalog
6. Return creation only for purchased products

## PART 1: Admin Panel Fixes (Frontend Only)

### Changes Needed in `admin-panel.component.ts`:

1. **Add Product Modal** (similar to user modal)
2. **Fix Photo Upload** (implement actual upload)
3. **Change € to TND** throughout

## PART 2: Backend - New Models & Services

### 1. Create Purchase Entity
```java
// File: retours-backend/src/main/java/retours_backend/entity/Purchase.java
@Entity
@Table(name = "purchases")
public class Purchase {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @ManyToOne
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;
    
    @Column(nullable = false)
    private LocalDateTime purchaseDate;
    
    private String serialNumber;
    
    @Column(nullable = false)
    private BigDecimal pricePaid;
    
    @Enumerated(EnumType.STRING)
    private PurchaseStatus status = PurchaseStatus.ACTIVE;
    
    // Getters and setters
}

enum PurchaseStatus {
    ACTIVE, RETURNED, CANCELLED
}
```

### 2. Create ProductReview Entity
```java
// File: retours-backend/src/main/java/retours_backend/entity/ProductReview.java
@Entity
@Table(name = "product_reviews")
public class ProductReview {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @ManyToOne
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;
    
    @Column(nullable = false)
    private Integer rating; // 1-5
    
    @Column(length = 1000)
    private String comment;
    
    @Column(nullable = false)
    private LocalDateTime reviewDate;
    
    // Getters and setters
}
```

### 3. Create Repositories
```java
// PurchaseRepository.java
public interface PurchaseRepository extends JpaRepository<Purchase, Long> {
    List<Purchase> findByUserId(Long userId);
    List<Purchase> findByUserIdAndProductId(Long userId, Long productId);
    boolean existsByUserIdAndProductId(Long userId, Long productId);
}

// ProductReviewRepository.java
public interface ProductReviewRepository extends JpaRepository<ProductReview, Long> {
    List<ProductReview> findByProductIdOrderByReviewDateDesc(Long productId);
    Optional<ProductReview> findByUserIdAndProductId(Long userId, Long productId);
}
```

### 4. Create DTOs
```java
// PurchaseDTO.java
public class PurchaseDTO {
    private Long id;
    private Long userId;
    private Long productId;
    private String productName;
    private LocalDateTime purchaseDate;
    private String serialNumber;
    private BigDecimal pricePaid;
    private String status;
}

// ProductReviewDTO.java
public class ProductReviewDTO {
    private Long id;
    private Long userId;
    private String userName;
    private Long productId;
    private Integer rating;
    private String comment;
    private LocalDateTime reviewDate;
}
```

### 5. Create Services
```java
// PurchaseService.java
@Service
public class PurchaseService {
    @Autowired
    private PurchaseRepository purchaseRepository;
    
    public Purchase createPurchase(Long userId, Long productId, BigDecimal price, String serialNumber) {
        Purchase purchase = new Purchase();
        purchase.setUserId(userId);
        purchase.setProductId(productId);
        purchase.setPurchaseDate(LocalDateTime.now());
        purchase.setPricePaid(price);
        purchase.setSerialNumber(serialNumber);
        purchase.setStatus(PurchaseStatus.ACTIVE);
        return purchaseRepository.save(purchase);
    }
    
    public List<Purchase> getUserPurchases(Long userId) {
        return purchaseRepository.findByUserId(userId);
    }
    
    public boolean hasUserPurchasedProduct(Long userId, Long productId) {
        return purchaseRepository.existsByUserIdAndProductId(userId, productId);
    }
}

// ProductReviewService.java
@Service
public class ProductReviewService {
    @Autowired
    private ProductReviewRepository reviewRepository;
    
    public ProductReview addReview(Long userId, Long productId, Integer rating, String comment) {
        ProductReview review = new ProductReview();
        review.setUserId(userId);
        review.setProductId(productId);
        review.setRating(rating);
        review.setComment(comment);
        review.setReviewDate(LocalDateTime.now());
        return reviewRepository.save(review);
    }
    
    public List<ProductReview> getProductReviews(Long productId) {
        return reviewRepository.findByProductIdOrderByReviewDateDesc(productId);
    }
}
```

### 6. Create Controllers
```java
// PurchaseController.java
@RestController
@RequestMapping("/api/purchases")
@CrossOrigin(origins = "*")
public class PurchaseController {
    @Autowired
    private PurchaseService purchaseService;
    
    @PostMapping
    public ResponseEntity<Purchase> createPurchase(@RequestBody PurchaseRequest request) {
        Purchase purchase = purchaseService.createPurchase(
            request.getUserId(),
            request.getProductId(),
            request.getPrice(),
            request.getSerialNumber()
        );
        return ResponseEntity.ok(purchase);
    }
    
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Purchase>> getUserPurchases(@PathVariable Long userId) {
        return ResponseEntity.ok(purchaseService.getUserPurchases(userId));
    }
    
    @GetMapping("/check/{userId}/{productId}")
    public ResponseEntity<Boolean> checkPurchase(@PathVariable Long userId, @PathVariable Long productId) {
        return ResponseEntity.ok(purchaseService.hasUserPurchasedProduct(userId, productId));
    }
}

// ProductReviewController.java
@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = "*")
public class ProductReviewController {
    @Autowired
    private ProductReviewService reviewService;
    
    @PostMapping
    public ResponseEntity<ProductReview> addReview(@RequestBody ReviewRequest request) {
        ProductReview review = reviewService.addReview(
            request.getUserId(),
            request.getProductId(),
            request.getRating(),
            request.getComment()
        );
        return ResponseEntity.ok(review);
    }
    
    @GetMapping("/product/{productId}")
    public ResponseEntity<List<ProductReview>> getProductReviews(@PathVariable Long productId) {
        return ResponseEntity.ok(reviewService.getProductReviews(productId));
    }
}
```

## PART 3: Frontend Services

### Create Purchase Service
```typescript
// File: retours-frontend/src/app/services/purchase.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Purchase {
  id: number;
  userId: number;
  productId: number;
  productName: string;
  purchaseDate: string;
  serialNumber?: string;
  pricePaid: number;
  status: string;
}

@Injectable({
  providedIn: 'root'
})
export class PurchaseService {
  private apiUrl = 'http://localhost:8080/api/purchases';

  constructor(private http: HttpClient) {}

  createPurchase(userId: number, productId: number, price: number, serialNumber?: string): Observable<Purchase> {
    return this.http.post<Purchase>(this.apiUrl, {
      userId,
      productId,
      price,
      serialNumber
    });
  }

  getUserPurchases(userId: number): Observable<Purchase[]> {
    return this.http.get<Purchase[]>(`${this.apiUrl}/user/${userId}`);
  }

  checkPurchase(userId: number, productId: number): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/check/${userId}/${productId}`);
  }
}
```

### Create Review Service
```typescript
// File: retours-frontend/src/app/services/review.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ProductReview {
  id: number;
  userId: number;
  userName: string;
  productId: number;
  rating: number;
  comment: string;
  reviewDate: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  private apiUrl = 'http://localhost:8080/api/reviews';

  constructor(private http: HttpClient) {}

  addReview(userId: number, productId: number, rating: number, comment: string): Observable<ProductReview> {
    return this.http.post<ProductReview>(this.apiUrl, {
      userId,
      productId,
      rating,
      comment
    });
  }

  getProductReviews(productId: number): Observable<ProductReview[]> {
    return this.http.get<ProductReview[]>(`${this.apiUrl}/product/${productId}`);
  }
}
```

## PART 4: Update Client Dashboard

The client dashboard needs major updates to:
1. Show catalog when "Acquérir un produit" is clicked
2. Implement purchase flow
3. Track purchases
4. Only allow returns for purchased products

This requires significant refactoring of the dashboard component.

## PART 5: Update Product Catalog

Add "Buy" button and purchase functionality to the catalog.

## Implementation Priority

1. **Backend First**: Create all entities, repositories, services, controllers
2. **Frontend Services**: Create purchase and review services
3. **Admin Panel**: Fix photo upload, modal, TND
4. **Client Dashboard**: Integrate catalog and purchase flow
5. **Review System**: Add review UI to products

## Next Steps

Would you like me to:
1. Implement the backend models and controllers?
2. Focus on specific frontend components?
3. Create a step-by-step implementation for one feature at a time?

This is a large project that requires both backend and frontend changes. I recommend implementing one feature at a time and testing thoroughly.
