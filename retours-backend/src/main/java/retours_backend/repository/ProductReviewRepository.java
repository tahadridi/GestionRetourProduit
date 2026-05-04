package retours_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import retours_backend.entity.ProductReview;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductReviewRepository extends JpaRepository<ProductReview, Long> {
    List<ProductReview> findByProductIdOrderByReviewDateDesc(Long productId);
    Optional<ProductReview> findByUserIdAndProductId(Long userId, Long productId);
    List<ProductReview> findByUserId(Long userId);
}
