package retours_backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import retours_backend.enumeration.Severity;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Données d'une non-conformité")
public class NonConformityDTO {
    @Schema(description = "Identifiant unique", example = "1")
    private Long id;

    @NotNull(message = "L'identifiant du retour est obligatoire")
    @Schema(description = "Identifiant du retour associé", example = "5")
    private Long retourId;

    @NotBlank(message = "La description est obligatoire")
    @Size(max = 2000, message = "La description ne peut pas dépasser 2000 caractères")
    @Schema(description = "Description de la non-conformité", example = "Produit endommagé à la réception")
    private String description;

    @NotNull(message = "La gravité est obligatoire")
    @Schema(description = "Niveau de gravité", example = "HAUTE")
    private Severity gravite;

    @NotBlank(message = "Le message au client est obligatoire")
    @Size(max = 2000, message = "Le message au client ne peut pas dépasser 2000 caractères")
    @Schema(description = "Message destiné au client", example = "Le produit est accepté car la panne est couverte par la garantie.")
    private String messageClient;

    @Schema(description = "Date de création")
    private LocalDateTime dateCreation;

    @Schema(description = "Date de dernière modification")
    private LocalDateTime dateModification;
}
