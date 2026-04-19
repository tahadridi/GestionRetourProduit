package retours_backend.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import retours_backend.entity.ProductReturn;
import retours_backend.entity.User;
import retours_backend.enumeration.ReturnStatus;

import java.time.LocalDateTime;
import java.util.Optional;

public interface ProductReturnRepository extends JpaRepository<ProductReturn, Long> {
    Optional<ProductReturn> findByNumeroRetour(String numeroRetour);
    Page<ProductReturn> findByEtatTraitement(ReturnStatus status, Pageable pageable);
    Page<ProductReturn> findByClient(User client, Pageable pageable);
    Page<ProductReturn> findByDateCreationBetween(LocalDateTime start, LocalDateTime end, Pageable pageable);
}
