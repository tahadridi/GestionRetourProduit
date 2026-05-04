package retours_backend.controller;

import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import retours_backend.dto.ProductReturnDTO;
import retours_backend.entity.ProductReturn;
import retours_backend.enumeration.ReturnStatus;
import retours_backend.service.ProductReturnService;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/returns")
@RequiredArgsConstructor
public class ProductReturnController {

    private final ProductReturnService productReturnService;

    @PostMapping
    public ResponseEntity<ProductReturnDTO> createReturn(@RequestBody ProductReturn productReturn) {
        ProductReturn created = productReturnService.createReturn(productReturn);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDTO(created));
    }

    @GetMapping
    public ResponseEntity<List<ProductReturnDTO>> getAllReturns() {
        List<ProductReturnDTO> returns = productReturnService.findAll().stream().map(this::toDTO).collect(Collectors.toList());
        return ResponseEntity.ok(returns);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductReturnDTO> getReturnById(@PathVariable Long id) {
        ProductReturn productReturn = productReturnService.findById(id);
        return productReturn != null ? ResponseEntity.ok(toDTO(productReturn)) : ResponseEntity.notFound().build();
    }

    @GetMapping("/numero/{numero}")
    public ResponseEntity<ProductReturnDTO> getReturnByNumero(@PathVariable String numero) {
        ProductReturn productReturn = productReturnService.findByNumeroRetour(numero);
        return productReturn != null ? ResponseEntity.ok(toDTO(productReturn)) : ResponseEntity.notFound().build();
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<Page<ProductReturnDTO>> getReturnsByStatus(@PathVariable ReturnStatus status, Pageable pageable) {
        Page<ProductReturnDTO> returns = productReturnService.findByStatus(status, pageable).map(this::toDTO);
        return ResponseEntity.ok(returns);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<ProductReturnDTO> updateStatus(@PathVariable Long id, @RequestParam ReturnStatus status) {
        ProductReturn updated = productReturnService.updateStatus(id, status);
        return updated != null ? ResponseEntity.ok(toDTO(updated)) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteReturn(@PathVariable Long id) {
        productReturnService.deleteReturn(id);
        return ResponseEntity.noContent().build();
    }

    private ProductReturnDTO toDTO(ProductReturn productReturn) {
        return new ProductReturnDTO(productReturn.getId(), productReturn.getNumeroRetour(), productReturn.getProduit().getId(), productReturn.getClient().getId(), productReturn.getRaison(), productReturn.getEtatTraitement(), productReturn.getImageRetourUrl(), productReturn.getDateCreation(), productReturn.getDateDernierTraitement());
    }
}
