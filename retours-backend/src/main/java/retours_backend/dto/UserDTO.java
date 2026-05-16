package retours_backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import retours_backend.enumeration.UserRole;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Données d'un utilisateur")
public class UserDTO {
    @Schema(description = "Identifiant unique", example = "1")
    private Long id;

    @NotBlank(message = "Le nom est obligatoire")
    @Schema(description = "Nom complet", example = "Jean Dupont")
    private String nom;

    @NotBlank(message = "L'email est obligatoire")
    @Email(message = "Format d'email invalide")
    @Schema(description = "Adresse email", example = "jean.dupont@example.com")
    private String email;

    @NotNull(message = "Le rôle est obligatoire")
    @Schema(description = "Rôle de l'utilisateur", example = "CLIENT")
    private UserRole role;

    @Schema(description = "Compte actif", example = "true")
    private Boolean actif;

    @Schema(description = "Date de création du compte")
    private LocalDateTime dateCreation;

    @Schema(description = "Date de dernière modification")
    private LocalDateTime dateModification;
}
