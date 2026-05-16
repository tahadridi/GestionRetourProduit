package retours_backend.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import retours_backend.entity.Notification;
import retours_backend.entity.Reclamation;
import retours_backend.entity.User;
import retours_backend.enumeration.NotificationType;
import retours_backend.enumeration.UserRole;
import retours_backend.repository.ReclamationRepository;
import retours_backend.repository.UserRepository;
import retours_backend.service.NotificationService;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/reclamations")
@RequiredArgsConstructor
@Tag(name = "Réclamations", description = "Gestion des réclamations clients")
public class ReclamationController {

    private final ReclamationRepository reclamationRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    @Data
    static class CreateReclamationRequest {
        @NotNull(message = "L'identifiant du client est obligatoire")
        private Long clientId;

        @NotBlank(message = "Le sujet est obligatoire")
        private String sujet;

        @NotBlank(message = "La description est obligatoire")
        private String description;
    }

    @Operation(summary = "Créer une réclamation")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Réclamation créée"),
        @ApiResponse(responseCode = "400", description = "Données invalides")
    })
    @PostMapping
    public ResponseEntity<?> createReclamation(@Valid @RequestBody CreateReclamationRequest req) {
        User client = userRepository.findById(req.getClientId()).orElse(null);
        if (client == null) return ResponseEntity.badRequest().body("Client not found");

        Reclamation rec = new Reclamation();
        rec.setClient(client);
        rec.setSujet(req.getSujet());
        rec.setDescription(req.getDescription());
        Reclamation saved = reclamationRepository.save(rec);

        String titre = "Nouvelle réclamation: " + req.getSujet();
        String message = "Le client " + client.getNom() + " a soumis une réclamation: " + req.getDescription();
        userRepository.findAll().stream()
            .filter(u -> u.getRole() == UserRole.ADMIN || u.getRole() == UserRole.EMPLOYE_QUALITE)
            .forEach(u -> {
                Notification notif = new Notification();
                notif.setUtilisateur(u);
                notif.setTitre(titre);
                notif.setMessage(message);
                notif.setType(NotificationType.WARNING);
                notif.setLu(false);
                notificationService.createNotification(notif);
            });

        return ResponseEntity.status(HttpStatus.CREATED).body(toDTO(saved));
    }

    @Operation(summary = "Lister toutes les réclamations")
    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<List<Map<String, Object>>> getAllReclamations() {
        return ResponseEntity.ok(reclamationRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList()));
    }

    @Operation(summary = "Lister les réclamations d'un client")
    @GetMapping("/client/{clientId}")
    @Transactional(readOnly = true)
    public ResponseEntity<List<Map<String, Object>>> getClientReclamations(@PathVariable Long clientId) {
        User client = userRepository.findById(clientId).orElse(null);
        if (client == null) return ResponseEntity.ok(List.of());
        return ResponseEntity.ok(reclamationRepository.findByClient(client).stream().map(this::toDTO).collect(Collectors.toList()));
    }

    @Operation(summary = "Mettre à jour le statut d'une réclamation")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Statut mis à jour"),
        @ApiResponse(responseCode = "404", description = "Réclamation non trouvée")
    })
    @PutMapping("/{id}/statut")
    public ResponseEntity<?> updateStatut(@PathVariable Long id, @RequestParam String statut, @RequestParam(required = false) String reponse) {
        Reclamation rec = reclamationRepository.findById(id).orElse(null);
        if (rec == null) return ResponseEntity.notFound().build();
        rec.setStatut(Reclamation.ReclamationStatus.valueOf(statut));
        if (reponse != null) rec.setReponse(reponse);
        rec.setDateTraitement(LocalDateTime.now());
        Reclamation updated = reclamationRepository.save(rec);
        Notification notif = new Notification();
        notif.setUtilisateur(updated.getClient());
        notif.setTitre("Votre réclamation a été traitée");
        notif.setMessage("Votre réclamation \"" + updated.getSujet() + "\" est maintenant: " + statut + (reponse != null ? ". Réponse: " + reponse : ""));
        notif.setType(NotificationType.INFO);
        notif.setLu(false);
        notificationService.createNotification(notif);
        return ResponseEntity.ok(toDTO(updated));
    }

    private Map<String, Object> toDTO(Reclamation r) {
        return Map.of(
            "id", r.getId(),
            "clientId", r.getClient().getId(),
            "clientNom", r.getClient().getNom(),
            "sujet", r.getSujet(),
            "description", r.getDescription(),
            "statut", r.getStatut().name(),
            "dateCreation", r.getDateCreation().toString(),
            "reponse", r.getReponse() != null ? r.getReponse() : ""
        );
    }
}
