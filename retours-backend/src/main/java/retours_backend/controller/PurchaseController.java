package retours_backend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import retours_backend.dto.PurchaseDTO;
import retours_backend.service.PurchaseService;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/purchases")
@CrossOrigin(origins = "*")
public class PurchaseController {
    
    @Autowired
    private PurchaseService purchaseService;
    
    @PostMapping
    public ResponseEntity<PurchaseDTO> createPurchase(@RequestBody Map<String, Object> request) {
        Long userId = Long.valueOf(request.get("userId").toString());
        Long productId = Long.valueOf(request.get("productId").toString());
        BigDecimal price = new BigDecimal(request.get("price").toString());
        String serialNumber = request.get("serialNumber") != null ? request.get("serialNumber").toString() : null;
        
        PurchaseDTO purchase = purchaseService.createPurchase(userId, productId, price, serialNumber);
        return ResponseEntity.ok(purchase);
    }
    
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<PurchaseDTO>> getUserPurchases(@PathVariable Long userId) {
        return ResponseEntity.ok(purchaseService.getUserPurchases(userId));
    }
    
    @GetMapping("/check/{userId}/{productId}")
    public ResponseEntity<Boolean> checkPurchase(@PathVariable Long userId, @PathVariable Long productId) {
        return ResponseEntity.ok(purchaseService.hasUserPurchasedProduct(userId, productId));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<PurchaseDTO> getPurchase(@PathVariable Long id) {
        return ResponseEntity.ok(purchaseService.getPurchaseById(id));
    }

    @GetMapping("/all")
    public ResponseEntity<List<PurchaseDTO>> getAllPurchases() {
        return ResponseEntity.ok(purchaseService.getAllPurchases());
    }

    @GetMapping("/revenue")
    public ResponseEntity<Map<String, Object>> getTotalRevenue() {
        return ResponseEntity.ok(purchaseService.getRevenueStats());
    }
}
