package retours_backend.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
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
@Tag(name = "Produits", description = "Gestion du catalogue produits")
public class ProductController {

    private final ProductService productService;

    @Operation(summary = "Créer un produit")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Produit créé"),
        @ApiResponse(responseCode = "400", description = "Données invalides")
    })
    @PostMapping
    public ResponseEntity<ProductDTO> createProduct(@Valid @RequestBody ProductDTO productDTO) {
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

    @Operation(summary = "Obtenir un produit par ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Produit trouvé"),
        @ApiResponse(responseCode = "404", description = "Produit non trouvé")
    })
    @GetMapping("/{id}")
    public ResponseEntity<ProductDTO> getProductById(@Parameter(description = "ID du produit") @PathVariable Long id) {
        Product product = productService.findById(id);
        return product != null ? ResponseEntity.ok(toDTO(product)) : ResponseEntity.notFound().build();
    }

    @Operation(summary = "Obtenir un produit par code")
    @GetMapping("/code/{code}")
    public ResponseEntity<ProductDTO> getProductByCode(@Parameter(description = "Code du produit") @PathVariable String code) {
        Product product = productService.findByCode(code);
        return product != null ? ResponseEntity.ok(toDTO(product)) : ResponseEntity.notFound().build();
    }

    @Operation(summary = "Lister tous les produits")
    @GetMapping
    public ResponseEntity<List<ProductDTO>> getAllProducts() {
        List<ProductDTO> products = productService.findAll().stream().map(this::toDTO).collect(Collectors.toList());
        return ResponseEntity.ok(products);
    }

    @Operation(summary = "Mettre à jour un produit")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Produit mis à jour"),
        @ApiResponse(responseCode = "400", description = "Données invalides"),
        @ApiResponse(responseCode = "404", description = "Produit non trouvé")
    })
    @PutMapping("/{id}")
    public ResponseEntity<ProductDTO> updateProduct(@PathVariable Long id, @Valid @RequestBody ProductDTO productDTO) {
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

    @Operation(summary = "Mettre à jour le stock d'un produit")
    @PutMapping("/{id}/stock")
    public ResponseEntity<ProductDTO> updateStock(@PathVariable Long id, @RequestParam Integer stock) {
        Product product = productService.updateStock(id, stock);
        return product != null ? ResponseEntity.ok(toDTO(product)) : ResponseEntity.notFound().build();
    }

    @Operation(summary = "Supprimer un produit")
    @ApiResponse(responseCode = "204", description = "Produit supprimé")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }

    private ProductDTO toDTO(Product product) {
        return new ProductDTO(product.getId(), product.getCode(), product.getNom(), product.getDescription(), product.getPrix(), product.getStockActuel(), product.getImageUrl(), product.getDateCreation());
    }
}
