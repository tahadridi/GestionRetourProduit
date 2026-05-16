package retours_backend.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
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
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/audit-logs")
@RequiredArgsConstructor
@Tag(name = "Journal d'audit", description = "Historique de toutes les actions utilisateurs")
public class AuditLogController {

    private final AuditLogService auditLogService;
    private final UserService userService;

    @Operation(summary = "Obtenir un log par ID")
    @GetMapping("/{id}")
    public ResponseEntity<AuditLogDTO> getAuditLogById(@PathVariable Long id) {
        AuditLog auditLog = auditLogService.findById(id);
        return auditLog != null ? ResponseEntity.ok(toDTO(auditLog)) : ResponseEntity.notFound().build();
    }

    @Operation(summary = "Lister tous les logs (triés par date décroissante)")
    @GetMapping
    public ResponseEntity<List<AuditLogDTO>> getAllAuditLogs() {
        return ResponseEntity.ok(
            auditLogService.findAll().stream().map(this::toDTO).collect(Collectors.toList())
        );
    }

    @Operation(summary = "Logs d'un utilisateur")
    @GetMapping("/user/{userId}")
    public ResponseEntity<Page<AuditLogDTO>> getAuditLogsByUser(@PathVariable Long userId, Pageable pageable) {
        var user = userService.findById(userId);
        if (user == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(auditLogService.findByUtilisateur(user, pageable).map(this::toDTO));
    }

    @Operation(summary = "Logs par type d'action")
    @GetMapping("/action/{action}")
    public ResponseEntity<Page<AuditLogDTO>> getAuditLogsByAction(@PathVariable AuditAction action, Pageable pageable) {
        return ResponseEntity.ok(auditLogService.findByAction(action, pageable).map(this::toDTO));
    }

    @Operation(summary = "Logs par type d'entité")
    @GetMapping("/entity-type/{entityType}")
    public ResponseEntity<Page<AuditLogDTO>> getAuditLogsByEntityType(@PathVariable String entityType, Pageable pageable) {
        return ResponseEntity.ok(auditLogService.findByEntiteType(entityType, pageable).map(this::toDTO));
    }

    @Operation(summary = "Logs par plage de dates")
    @GetMapping("/date-range")
    public ResponseEntity<Page<AuditLogDTO>> getAuditLogsByDateRange(
            @RequestParam LocalDateTime start, @RequestParam LocalDateTime end, Pageable pageable) {
        return ResponseEntity.ok(auditLogService.findByDateRange(start, end, pageable).map(this::toDTO));
    }

    @Operation(summary = "Supprimer un log")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAuditLog(@PathVariable Long id) {
        auditLogService.deleteAuditLog(id);
        return ResponseEntity.noContent().build();
    }

    private AuditLogDTO toDTO(AuditLog log) {
        String userName = log.getUtilisateur() != null ? log.getUtilisateur().getNom() : "Système";
        String userRole = log.getUtilisateur() != null ? log.getUtilisateur().getRole().name() : "";
        Long userId = log.getUtilisateur() != null ? log.getUtilisateur().getId() : null;
        String description = buildDescription(log, userName);

        return new AuditLogDTO(
            log.getId(),
            log.getEntiteType(),
            log.getEntiteId(),
            log.getAction(),
            userId,
            userName,
            userRole,
            description,
            log.getAdresseIp(),
            log.getUserAgent(),
            log.getAnciennesValeurs(),
            log.getNouvellesValeurs(),
            log.getDateAction()
        );
    }

    private String buildDescription(AuditLog log, String userName) {
        String entity = log.getEntiteType() != null ? log.getEntiteType() : "";
        Long entityId = log.getEntiteId();
        String ref = entityId != null ? " #" + entityId : "";

        return switch (log.getAction()) {
            case LOGIN, SIGN_IN   -> userName + " s'est connecté";
            case LOGOUT, SIGN_OUT -> userName + " s'est déconnecté";
            case RETURN_CREATED   -> userName + " a créé un retour" + ref;
            case RETURN_APPROVED  -> userName + " a approuvé le retour" + ref;
            case RETURN_REJECTED  -> userName + " a rejeté le retour" + ref;
            case RETURN_EN_COURS  -> userName + " a mis le retour" + ref + " en cours";
            case RETURN_STATUS_CHANGED -> userName + " a modifié le statut du retour" + ref;
            case CREATE           -> userName + " a créé " + entity + ref;
            case UPDATE           -> userName + " a modifié " + entity + ref;
            case DELETE           -> userName + " a supprimé " + entity + ref;
        };
    }
}
