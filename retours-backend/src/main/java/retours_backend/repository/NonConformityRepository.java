package retours_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import retours_backend.entity.NonConformity;
import retours_backend.entity.ProductReturn;
import retours_backend.enumeration.Severity;

import java.util.List;

public interface NonConformityRepository extends JpaRepository<NonConformity, Long> {
    List<NonConformity> findByRetour(ProductReturn retour);
    List<NonConformity> findByGravite(Severity gravite);
}
