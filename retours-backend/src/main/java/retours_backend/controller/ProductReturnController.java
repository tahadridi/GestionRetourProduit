package retours_backend.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import retours_backend.dto.ProductReturnDTO;
import retours_backend.entity.Notification;
import retours_backend.entity.Product;
import retours_backend.entity.ProductReturn;
import retours_backend.entity.User;
import retours_backend.enumeration.NotificationType;
import retours_backend.enumeration.ReturnStatus;
import retours_backend.enumeration.UserRole;
import retours_backend.repository.ProductRepository;
import retours_backend.repository.UserRepository;
import retours_backend.service.NotificationService;
import retours_backend.service.ProductReturnService;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/returns")
@RequiredArgsConstructor
@Tag(name = "Retours produits", description = "Gestion des retours produits")
public class ProductReturnController {

    private final ProductReturnService productReturnService;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    static class CreateReturnRequest {
        @NotNull(message = "Le produit est obligatoire")
        private ProductRef produit;

        @NotNull(message = "Le client est obligatoire")
        private ClientRef client;

        @NotBlank(message = "La raison est obligatoire")
        private String raison;

        private String imageRetourUrl;

        public ProductRef getProduit() { return produit; }
        public void setProduit(ProductRef produit) { this.produit = produit; }
        public ClientRef getClient() { return client; }
        public void setClient(ClientRef client) { this.client = client; }
        public String getRaison() { return raison; }
        public void setRaison(String raison) { this.raison = raison; }
        public String getImageRetourUrl() { return imageRetourUrl; }
        public void setImageRetourUrl(String imageRetourUrl) { this.imageRetourUrl = imageRetourUrl; }

        static class ProductRef {
            @NotNull(message = "L'ID du produit est obligatoire")
            private Long id;
            public Long getId() { return id; }
            public void setId(Long id) { this.id = id; }
        }
        static class ClientRef {
            @NotNull(message = "L'ID du client est obligatoire")
            private Long id;
            public Long getId() { return id; }
            public void setId(Long id) { this.id = id; }
        }
    }

    @Operation(summary = "Créer un retour produit")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Retour créé"),
        @ApiResponse(responseCode = "400", description = "Données invalides")
    })
    @PostMapping
    public ResponseEntity<?> createReturn(@Valid @RequestBody CreateReturnRequest req) {
        if (req.getProduit() == null || req.getProduit().getId() == null)
            return ResponseEntity.badRequest().body("Product ID is required");
        if (req.getClient() == null || req.getClient().getId() == null)
            return ResponseEntity.badRequest().body("Client ID is required");

        Product product = productRepository.findById(req.getProduit().getId()).orElse(null);
        if (product == null) return ResponseEntity.badRequest().body("Product not found");

        User client = userRepository.findById(req.getClient().getId()).orElse(null);
        if (client == null) return ResponseEntity.badRequest().body("Client not found");

        ProductReturn productReturn = new ProductReturn();
        productReturn.setProduit(product);
        productReturn.setClient(client);
        productReturn.setRaison(req.getRaison());
        productReturn.setImageRetourUrl(req.getImageRetourUrl());

        ProductReturn created = productReturnService.createReturn(productReturn);

        String titre = "Nouveau retour: " + product.getNom();
        String message = "Le client " + client.getNom() + " a soumis un retour pour " + product.getNom() + ". Raison: " + req.getRaison();
        userRepository.findAll().stream()
            .filter(u -> u.getRole() == UserRole.ADMIN || u.getRole() == UserRole.EMPLOYE_QUALITE)
            .forEach(u -> {
                Notification notif = new Notification();
                notif.setUtilisateur(u);
                notif.setTitre(titre);
                notif.setMessage(message);
                notif.setType(NotificationType.WARNING);
                notif.setRetour(created);
                notif.setLu(false);
                notificationService.createNotification(notif);
            });

        return ResponseEntity.status(HttpStatus.CREATED).body(toDTO(created));
    }

    @Operation(summary = "Lister tous les retours")
    @GetMapping
    public ResponseEntity<List<ProductReturnDTO>> getAllReturns() {
        List<ProductReturnDTO> returns = productReturnService.findAll().stream().map(this::toDTO).collect(Collectors.toList());
        return ResponseEntity.ok(returns);
    }

    @Operation(summary = "Obtenir un retour par ID")
    @GetMapping("/{id}")
    public ResponseEntity<ProductReturnDTO> getReturnById(@PathVariable Long id) {
        ProductReturn productReturn = productReturnService.findById(id);
        return productReturn != null ? ResponseEntity.ok(toDTO(productReturn)) : ResponseEntity.notFound().build();
    }

    @Operation(summary = "Obtenir un retour par numéro")
    @GetMapping("/numero/{numero}")
    public ResponseEntity<ProductReturnDTO> getReturnByNumero(@PathVariable String numero) {
        ProductReturn productReturn = productReturnService.findByNumeroRetour(numero);
        return productReturn != null ? ResponseEntity.ok(toDTO(productReturn)) : ResponseEntity.notFound().build();
    }

    @Operation(summary = "Lister les retours par statut")
    @GetMapping("/status/{status}")
    public ResponseEntity<Page<ProductReturnDTO>> getReturnsByStatus(@PathVariable ReturnStatus status, Pageable pageable) {
        Page<ProductReturnDTO> returns = productReturnService.findByStatus(status, pageable).map(this::toDTO);
        return ResponseEntity.ok(returns);
    }

    @Operation(summary = "Mettre à jour le statut d'un retour")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Statut mis à jour"),
        @ApiResponse(responseCode = "404", description = "Retour non trouvé"),
        @ApiResponse(responseCode = "409", description = "Statut final — modification impossible")
    })
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestParam ReturnStatus status) {
        try {
            ProductReturn updated = productReturnService.updateStatus(id, status);
            if (updated == null) return ResponseEntity.notFound().build();
            Notification notif = new Notification();
            notif.setUtilisateur(updated.getClient());
            notif.setTitre("Statut de votre retour mis à jour");
            notif.setMessage("Votre retour " + updated.getNumeroRetour() + " est maintenant: " + status.name());
            notif.setType(NotificationType.INFO);
            notif.setRetour(updated);
            notif.setLu(false);
            notificationService.createNotification(notif);
            return ResponseEntity.ok(toDTO(updated));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(409).body(e.getMessage());
        }
    }

    @Operation(summary = "Supprimer un retour")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteReturn(@PathVariable Long id) {
        productReturnService.deleteReturn(id);
        return ResponseEntity.noContent().build();
    }

    private ProductReturnDTO toDTO(ProductReturn productReturn) {
        return new ProductReturnDTO(
            productReturn.getId(),
            productReturn.getNumeroRetour(),
            productReturn.getProduit().getId(),
            productReturn.getProduit().getNom(),
            productReturn.getProduit().getCode(),
            productReturn.getClient().getId(),
            productReturn.getClient().getNom(),
            productReturn.getRaison(),
            productReturn.getEtatTraitement(),
            productReturn.getImageRetourUrl(),
            productReturn.getDateCreation(),
            productReturn.getDateDernierTraitement()
        );
    }
}
