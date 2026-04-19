package retours_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import retours_backend.entity.ProductReturn;
import retours_backend.entity.ReturnHistory;
import retours_backend.enumeration.AuditAction;

import java.util.List;

public interface ReturnHistoryRepository extends JpaRepository<ReturnHistory, Long> {
    List<ReturnHistory> findByRetour(ProductReturn retour);
    List<ReturnHistory> findByAction(AuditAction action);
}
