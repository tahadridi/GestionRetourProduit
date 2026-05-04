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
        return purchaseRepository.findByUserId(userId).stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }
    
    public boolean hasUserPurchasedProduct(Long userId, Long productId) {
        return purchaseRepository.existsByUserIdAndProductId(userId, productId);
    }
    
    public PurchaseDTO getPurchaseById(Long id) {
        Purchase purchase = purchaseRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Purchase not found"));
        return convertToDTO(purchase);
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
