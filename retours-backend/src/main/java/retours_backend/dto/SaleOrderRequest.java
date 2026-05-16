package retours_backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Requête de création d'une commande de vente")
public class SaleOrderRequest {
    @Schema(description = "Identifiant externe de la commande", example = "ORD-2026-001")
    private String orderId;

    @NotNull(message = "L'identifiant du client est obligatoire")
    @Schema(description = "Identifiant du client", example = "3")
    private Long clientId;

    @Schema(description = "Date de la commande")
    private LocalDateTime orderDate;

    @NotEmpty(message = "La commande doit contenir au moins un article")
    @Valid
    @Schema(description = "Liste des articles commandés")
    private List<PurchaseItemRequest> items;
}
