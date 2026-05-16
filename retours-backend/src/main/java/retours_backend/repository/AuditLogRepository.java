package retours_backend.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import retours_backend.entity.AuditLog;
import retours_backend.entity.User;
import retours_backend.enumeration.AuditAction;

import java.time.LocalDateTime;
import java.util.List;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    List<AuditLog> findAllByOrderByDateActionDesc();
    Page<AuditLog> findByUtilisateur(User utilisateur, Pageable pageable);
    Page<AuditLog> findByAction(AuditAction action, Pageable pageable);
    Page<AuditLog> findByEntiteType(String entiteType, Pageable pageable);
    Page<AuditLog> findByDateActionBetween(LocalDateTime start, LocalDateTime end, Pageable pageable);
}
