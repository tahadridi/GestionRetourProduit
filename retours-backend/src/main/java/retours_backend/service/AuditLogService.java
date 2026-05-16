package retours_backend.service;

import lombok.RequiredArgsConstructor;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import retours_backend.entity.AuditLog;
import retours_backend.entity.User;
import retours_backend.enumeration.AuditAction;
import retours_backend.repository.AuditLogRepository;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    public AuditLog createAuditLog(AuditLog auditLog) {
        return auditLogRepository.save(auditLog);
    }

    /**
     * Logs an action asynchronously in its own transaction.
     * Failures are silently ignored — audit logging must NEVER break the main operation.
     */
    @Async
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void log(User user, AuditAction action, String entiteType, Long entiteId, String ip) {
        try {
            AuditLog log = new AuditLog();
            log.setUtilisateur(user);
            log.setAction(action);
            log.setEntiteType(entiteType != null ? entiteType : "SYSTEM");
            log.setEntiteId(entiteId != null ? entiteId : 0L);
            log.setAdresseIp(ip);
            log.setDateAction(LocalDateTime.now());
            log.setTimestamp(LocalDateTime.now());
            auditLogRepository.save(log);
        } catch (Exception e) {
            LoggerFactory.getLogger(AuditLogService.class)
                .warn("Audit log write failed (ignored): {}", e.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public AuditLog findById(Long id) {
        return auditLogRepository.findById(id).orElse(null);
    }

    @Transactional(readOnly = true)
    public List<AuditLog> findAll() {
        return auditLogRepository.findAllByOrderByDateActionDesc();
    }

    @Transactional(readOnly = true)
    public Page<AuditLog> findByUtilisateur(User utilisateur, Pageable pageable) {
        return auditLogRepository.findByUtilisateur(utilisateur, pageable);
    }

    @Transactional(readOnly = true)
    public Page<AuditLog> findByAction(AuditAction action, Pageable pageable) {
        return auditLogRepository.findByAction(action, pageable);
    }

    @Transactional(readOnly = true)
    public Page<AuditLog> findByEntiteType(String entiteType, Pageable pageable) {
        return auditLogRepository.findByEntiteType(entiteType, pageable);
    }

    @Transactional(readOnly = true)
    public Page<AuditLog> findByDateRange(LocalDateTime start, LocalDateTime end, Pageable pageable) {
        return auditLogRepository.findByDateActionBetween(start, end, pageable);
    }

    @Transactional
    public void deleteAuditLog(Long id) {
        auditLogRepository.deleteById(id);
    }
}
