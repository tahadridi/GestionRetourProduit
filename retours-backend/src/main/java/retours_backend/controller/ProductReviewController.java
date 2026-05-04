package retours_backend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import retours_backend.dto.ProductReviewDTO;
import retours_backend.service.ProductReviewService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = "*")
public class ProductReviewController {
    
    @Autowired
    private ProductReviewService reviewService;
    
    @PostMapping
    public ResponseEntity<ProductReviewDTO> addReview(@RequestBody Map<String, Object> request) {
        Long userId = Long.valueOf(request.get("userId").toString());
        Long productId = Long.valueOf(request.get("productId").toString());
        Integer rating = Integer.valueOf(request.get("rating").toString());
        String comment = request.get("comment") != null ? request.get("comment").toString() : "";
        
        ProductReviewDTO review = reviewService.addReview(userId, productId, rating, comment);
        return ResponseEntity.ok(review);
    }
    
    @GetMapping("/product/{productId}")
    public ResponseEntity<List<ProductReviewDTO>> getProductReviews(@PathVariable Long productId) {
        return ResponseEntity.ok(reviewService.getProductReviews(productId));
    }
    
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<ProductReviewDTO>> getUserReviews(@PathVariable Long userId) {
        return ResponseEntity.ok(reviewService.getUserReviews(userId));
    }
}
