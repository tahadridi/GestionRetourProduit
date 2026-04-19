package retours_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import retours_backend.entity.Product;

import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {
    Optional<Product> findByCode(String code);
}
