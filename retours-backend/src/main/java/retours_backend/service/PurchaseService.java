package retours_backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import retours_backend.dto.PurchaseDTO;
import retours_backend.entity.Purchase;
import retours_backend.entity.Product;
import retours_backend.entity.User;
import retours_backend.enumeration.PurchaseStatus;
import retours_backend.repository.PurchaseRepository;
import retours_backend.repository.ProductRepository;
import retours_backend.repository.UserRepository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PurchaseService {
    
    @Autowired
    private PurchaseRepository purchaseRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private ProductRepository productRepository;
    
    public PurchaseDTO createPurchase(Long userId, Long productId, BigDecimal price, String serialNumber) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        Product product = productRepository.findById(productId)
            .orElseThrow(() -> new RuntimeException("Product not found"));

        if (product.getStockActuel() <= 0) {
            throw new RuntimeException("Ce produit n'est plus en stock");
        }

        // Decrement stock
        product.setStockActuel(product.getStockActuel() - 1);
        productRepository.save(product);

        Purchase purchase = new Purchase();
        purchase.setUser(user);
        purchase.setProduct(product);
        purchase.setPurchaseDate(LocalDateTime.now());
        purchase.setPricePaid(price);
        purchase.setSerialNumber(serialNumber);
        purchase.setStatus(PurchaseStatus.ACTIVE);

        Purchase saved = purchaseRepository.save(purchase);
        return convertToDTO(saved);
    }
    
    public List<PurchaseDTO> getUserPurchases(Long userId) {
        return purchaseRepository.findByUser_Id(userId).stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }
    
    public boolean hasUserPurchasedProduct(Long userId, Long productId) {
        return purchaseRepository.existsByUser_IdAndProduct_Id(userId, productId);
    }
    
    public PurchaseDTO getPurchaseById(Long id) {
        Purchase purchase = purchaseRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Purchase not found"));
        return convertToDTO(purchase);
    }

    public List<PurchaseDTO> getAllPurchases() {
        return purchaseRepository.findAll().stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }

    public java.util.Map<String, Object> getRevenueStats() {
        List<Purchase> all = purchaseRepository.findAll();
        java.math.BigDecimal total = all.stream()
            .map(Purchase::getPricePaid)
            .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add);
        java.util.Map<String, Object> stats = new java.util.HashMap<>();
        stats.put("totalRevenue", total);
        stats.put("totalPurchases", all.size());
        return stats;
    }
    
    private PurchaseDTO convertToDTO(Purchase purchase) {
        PurchaseDTO dto = new PurchaseDTO();
        dto.setId(purchase.getId());
        dto.setUserId(purchase.getUser().getId());
        dto.setUserName(purchase.getUser().getNom());
        dto.setProductId(purchase.getProduct().getId());
        dto.setProductName(purchase.getProduct().getNom());
        dto.setProductCode(purchase.getProduct().getCode());
        dto.setPurchaseDate(purchase.getPurchaseDate());
        dto.setSerialNumber(purchase.getSerialNumber());
        dto.setPricePaid(purchase.getPricePaid());
        dto.setStatus(purchase.getStatus().name());
        return dto;
    }
}
