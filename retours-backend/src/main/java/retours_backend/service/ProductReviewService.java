package retours_backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import retours_backend.dto.ProductReviewDTO;
import retours_backend.entity.Product;
import retours_backend.entity.ProductReview;
import retours_backend.entity.User;
import retours_backend.repository.ProductRepository;
import retours_backend.repository.ProductReviewRepository;
import retours_backend.repository.UserRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProductReviewService {
    
    @Autowired
    private ProductReviewRepository reviewRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private ProductRepository productRepository;
    
    public ProductReviewDTO addReview(Long userId, Long productId, Integer rating, String comment) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        Product product = productRepository.findById(productId)
            .orElseThrow(() -> new RuntimeException("Product not found"));
        
        ProductReview review = new ProductReview();
        review.setUser(user);
        review.setProduct(product);
        review.setRating(rating);
        review.setComment(comment);
        review.setReviewDate(LocalDateTime.now());
        
        ProductReview saved = reviewRepository.save(review);
        return convertToDTO(saved);
    }
    
    public List<ProductReviewDTO> getProductReviews(Long productId) {
        return reviewRepository.findByProductIdOrderByReviewDateDesc(productId).stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }
    
    public List<ProductReviewDTO> getUserReviews(Long userId) {
        return reviewRepository.findByUserId(userId).stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }
    
    private ProductReviewDTO convertToDTO(ProductReview review) {
        ProductReviewDTO dto = new ProductReviewDTO();
        dto.setId(review.getId());
        dto.setUserId(review.getUser().getId());
        dto.setUserName(review.getUser().getNom());
        dto.setProductId(review.getProduct().getId());
        dto.setRating(review.getRating());
        dto.setComment(review.getComment());
        dto.setReviewDate(review.getReviewDate());
        return dto;
    }
}
