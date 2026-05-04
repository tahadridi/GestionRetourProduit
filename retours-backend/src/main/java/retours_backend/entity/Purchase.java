package retours_backend.entity;

import jakarta.persistence.*;
import retours_backend.enumeration.PurchaseStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "purchases")
public class Purchase {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @ManyToOne
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;
    
    @Column(nullable = false)
    private LocalDateTime purchaseDate;
    
    private String serialNumber;
    
    @Column(nullable = false)
    private BigDecimal pricePaid;
    
    @Enumerated(EnumType.STRING)
    private PurchaseStatus status = PurchaseStatus.ACTIVE;
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public User getUser() {
        return user;
    }
    
    public void setUser(User user) {
        this.user = user;
    }
    
    public Product getProduct() {
        return product;
    }
    
    public void setProduct(Product product) {
        this.product = product;
    }
    
    public LocalDateTime getPurchaseDate() {
        return purchaseDate;
    }
    
    public void setPurchaseDate(LocalDateTime purchaseDate) {
        this.purchaseDate = purchaseDate;
    }
    
    public String getSerialNumber() {
        return serialNumber;
    }
    
    public void setSerialNumber(String serialNumber) {
        this.serialNumber = serialNumber;
    }
    
    public BigDecimal getPricePaid() {
        return pricePaid;
    }
    
    public void setPricePaid(BigDecimal pricePaid) {
        this.pricePaid = pricePaid;
    }
    
    public PurchaseStatus getStatus() {
        return status;
    }
    
    public void setStatus(PurchaseStatus status) {
        this.status = status;
    }
}
