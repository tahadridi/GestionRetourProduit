package retours_backend.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import retours_backend.dto.AuditLogDTO;
import retours_backend.entity.AuditLog;
import retours_backend.enumeration.AuditAction;
import retours_backend.service.AuditLogService;
import retours_backend.service.UserService;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/audit-logs")
@RequiredArgsConstructor
public class AuditLogController {

    private final AuditLogService auditLogService;
    private final UserService userService;

    @GetMapping("/{id}")
    public ResponseEntity<AuditLogDTO> getAuditLogById(@PathVariable Long id) {
        AuditLog auditLog = auditLogService.findById(id);
        return auditLog != null ? ResponseEntity.ok(toDTO(auditLog)) : ResponseEntity.notFound().build();
    }

    @GetMapping
    public ResponseEntity<java.util.List<AuditLogDTO>> getAllAuditLogs() {
        return ResponseEntity.ok(
            auditLogService.findAll().stream().map(this::toDTO).collect(java.util.stream.Collectors.toList())
        );
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<Page<AuditLogDTO>> getAuditLogsByUser(@PathVariable Long userId, Pageable pageable) {
        var user = userService.findById(userId);
        if (user == null) return ResponseEntity.notFound().build();
        Page<AuditLogDTO> logs = auditLogService.findByUtilisateur(user, pageable).map(this::toDTO);
        return ResponseEntity.ok(logs);
    }

    @GetMapping("/action/{action}")
    public ResponseEntity<Page<AuditLogDTO>> getAuditLogsByAction(@PathVariable AuditAction action, Pageable pageable) {
        Page<AuditLogDTO> logs = auditLogService.findByAction(action, pageable).map(this::toDTO);
        return ResponseEntity.ok(logs);
    }

    @GetMapping("/entity-type/{entityType}")
    public ResponseEntity<Page<AuditLogDTO>> getAuditLogsByEntityType(@PathVariable String entityType, Pageable pageable) {
        Page<AuditLogDTO> logs = auditLogService.findByEntiteType(entityType, pageable).map(this::toDTO);
        return ResponseEntity.ok(logs);
    }

    @GetMapping("/date-range")
    public ResponseEntity<Page<AuditLogDTO>> getAuditLogsByDateRange(@RequestParam LocalDateTime start, @RequestParam LocalDateTime end, Pageable pageable) {
        Page<AuditLogDTO> logs = auditLogService.findByDateRange(start, end, pageable).map(this::toDTO);
        return ResponseEntity.ok(logs);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAuditLog(@PathVariable Long id) {
        auditLogService.deleteAuditLog(id);
        return ResponseEntity.noContent().build();
    }

    private AuditLogDTO toDTO(AuditLog auditLog) {
        return new AuditLogDTO(auditLog.getId(), auditLog.getEntiteType(), auditLog.getEntiteId(), auditLog.getAction(), auditLog.getUtilisateur() != null ? auditLog.getUtilisateur().getId() : null, auditLog.getAdresseIp(), auditLog.getUserAgent(), auditLog.getAnciennesValeurs(), auditLog.getNouvellesValeurs(), auditLog.getDateAction());
    }
}
