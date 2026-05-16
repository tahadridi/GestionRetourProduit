package retours_backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Schema(description = "Données d'un produit")
public class ProductDTO {
    @Schema(description = "Identifiant unique", example = "1")
    private Long id;

    @NotBlank(message = "Le code produit est obligatoire")
    @Size(max = 50, message = "Le code ne peut pas dépasser 50 caractères")
    @Schema(description = "Code unique du produit", example = "PRD-2026-001")
    private String code;

    @NotBlank(message = "Le nom du produit est obligatoire")
    @Size(max = 200, message = "Le nom ne peut pas dépasser 200 caractères")
    @Schema(description = "Nom du produit", example = "Laptop Dell XPS 15")
    private String nom;

    @Size(max = 1000, message = "La description ne peut pas dépasser 1000 caractères")
    @Schema(description = "Description du produit")
    private String description;

    @DecimalMin(value = "0.0", inclusive = false, message = "Le prix doit être supérieur à 0")
    @Schema(description = "Prix en TND", example = "1299.99")
    private BigDecimal prix;

    @Min(value = 0, message = "Le stock ne peut pas être négatif")
    @Schema(description = "Quantité en stock", example = "50")
    private Integer stockActuel;

    @Schema(description = "URL de l'image du produit")
    private String imageUrl;

    @Schema(description = "Date de création")
    private LocalDateTime dateCreation;

    public ProductDTO() {}

    public ProductDTO(Long id, String code, String nom, String description, BigDecimal prix, Integer stockActuel, String imageUrl, LocalDateTime dateCreation) {
        this.id = id; this.code = code; this.nom = nom; this.description = description;
        this.prix = prix; this.stockActuel = stockActuel; this.imageUrl = imageUrl; this.dateCreation = dateCreation;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public BigDecimal getPrix() { return prix; }
    public void setPrix(BigDecimal prix) { this.prix = prix; }
    public Integer getStockActuel() { return stockActuel; }
    public void setStockActuel(Integer stockActuel) { this.stockActuel = stockActuel; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public LocalDateTime getDateCreation() { return dateCreation; }
    public void setDateCreation(LocalDateTime dateCreation) { this.dateCreation = dateCreation; }
}
