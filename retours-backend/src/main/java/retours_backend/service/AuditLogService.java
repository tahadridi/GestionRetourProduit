package retours_backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import retours_backend.entity.AuditLog;
import retours_backend.entity.User;
import retours_backend.enumeration.AuditAction;
import retours_backend.repository.AuditLogRepository;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Transactional
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    public AuditLog createAuditLog(AuditLog auditLog) {
        return auditLogRepository.save(auditLog);
    }

    public AuditLog findById(Long id) {
        return auditLogRepository.findById(id).orElse(null);
    }

    public java.util.List<AuditLog> findAll() {
        return auditLogRepository.findAll();
    }

    public Page<AuditLog> findByUtilisateur(User utilisateur, Pageable pageable) {
        return auditLogRepository.findByUtilisateur(utilisateur, pageable);
    }

    public Page<AuditLog> findByAction(AuditAction action, Pageable pageable) {
        return auditLogRepository.findByAction(action, pageable);
    }

    public Page<AuditLog> findByEntiteType(String entiteType, Pageable pageable) {
        return auditLogRepository.findByEntiteType(entiteType, pageable);
    }

    public Page<AuditLog> findByDateRange(LocalDateTime start, LocalDateTime end, Pageable pageable) {
        return auditLogRepository.findByDateActionBetween(start, end, pageable);
    }

    public void deleteAuditLog(Long id) {
        auditLogRepository.deleteById(id);
    }
}
