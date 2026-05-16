package retours_backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Article d'une commande")
public class PurchaseItemRequest {
    @NotBlank(message = "Le code produit est obligatoire")
    @Schema(description = "Code du produit", example = "PRD-2026-001")
    private String productCode;

    @NotNull(message = "La quantité est obligatoire")
    @Min(value = 1, message = "La quantité doit être au moins 1")
    @Schema(description = "Quantité commandée", example = "2")
    private Integer quantity;
}
