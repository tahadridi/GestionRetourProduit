package retours_backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class ProductDTO {
    private Long id;
    private String code;
    private String nom;
    private String description;
    private BigDecimal prix;
    private Integer stockActuel;
    private String imageUrl;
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
