package retours_backend.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import retours_backend.dto.ProductDTO;
import retours_backend.entity.Product;
import retours_backend.service.ProductService;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @PostMapping
    public ResponseEntity<ProductDTO> createProduct(@RequestBody ProductDTO productDTO) {
        Product product = productService.createProduct(
            productDTO.getCode(), 
            productDTO.getNom(), 
            productDTO.getDescription(), 
            productDTO.getPrix(),
            productDTO.getStockActuel(),
            productDTO.getImageUrl()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(toDTO(product));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductDTO> getProductById(@PathVariable Long id) {
        Product product = productService.findById(id);
        return product != null ? ResponseEntity.ok(toDTO(product)) : ResponseEntity.notFound().build();
    }

    @GetMapping("/code/{code}")
    public ResponseEntity<ProductDTO> getProductByCode(@PathVariable String code) {
        Product product = productService.findByCode(code);
        return product != null ? ResponseEntity.ok(toDTO(product)) : ResponseEntity.notFound().build();
    }

    @GetMapping
    public ResponseEntity<List<ProductDTO>> getAllProducts() {
        List<ProductDTO> products = productService.findAll().stream().map(this::toDTO).collect(Collectors.toList());
        return ResponseEntity.ok(products);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductDTO> updateProduct(@PathVariable Long id, @RequestBody ProductDTO productDTO) {
        Product product = productService.updateProduct(
            id, 
            productDTO.getNom(), 
            productDTO.getDescription(), 
            productDTO.getPrix(),
            productDTO.getStockActuel(),
            productDTO.getImageUrl()
        );
        return product != null ? ResponseEntity.ok(toDTO(product)) : ResponseEntity.notFound().build();
    }

    @PutMapping("/{id}/stock")
    public ResponseEntity<ProductDTO> updateStock(@PathVariable Long id, @RequestParam Integer stock) {
        Product product = productService.updateStock(id, stock);
        return product != null ? ResponseEntity.ok(toDTO(product)) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }

    private ProductDTO toDTO(Product product) {
        return new ProductDTO(product.getId(), product.getCode(), product.getNom(), product.getDescription(), product.getPrix(), product.getStockActuel(), product.getImageUrl(), product.getDateCreation());
    }
}
