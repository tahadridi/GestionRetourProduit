package retours_backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "product")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String code;

    @Column(nullable = false)
    private String nom;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private BigDecimal prix;

    @Column(nullable = false)
    private Integer stockActuel = 0;

    private String imageUrl;

    @Column(nullable = false, updatable = false)
    private LocalDateTime dateCreation = LocalDateTime.now();

    @OneToMany(mappedBy = "produit", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private List<ProductReturn> productReturns;

    // Explicit getters to ensure compilation
    public Long getId() { return id; }
    public String getCode() { return code; }
    public String getNom() { return nom; }
    public String getDescription() { return description; }
    public BigDecimal getPrix() { return prix; }
    public Integer getStockActuel() { return stockActuel; }
    public String getImageUrl() { return imageUrl; }
    public LocalDateTime getDateCreation() { return dateCreation; }
    public List<ProductReturn> getProductReturns() { return productReturns; }

    // Explicit setters
    public void setId(Long id) { this.id = id; }
    public void setCode(String code) { this.code = code; }
    public void setNom(String nom) { this.nom = nom; }
    public void setDescription(String description) { this.description = description; }
    public void setPrix(BigDecimal prix) { this.prix = prix; }
    public void setStockActuel(Integer stockActuel) { this.stockActuel = stockActuel; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public void setDateCreation(LocalDateTime dateCreation) { this.dateCreation = dateCreation; }
    public void setProductReturns(List<ProductReturn> productReturns) { this.productReturns = productReturns; }
}
