package retours_backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import retours_backend.entity.Product;
import retours_backend.repository.ProductRepository;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductService {

    private final ProductRepository productRepository;

    public Product createProduct(String code, String nom, String description, BigDecimal prix) {
        Product product = new Product();
        product.setCode(code);
        product.setNom(nom);
        product.setDescription(description);
        product.setPrix(prix);
        product.setStockActuel(0);
        return productRepository.save(product);
    }

    public Product findById(Long id) {
        return productRepository.findById(id).orElse(null);
    }

    public Product findByCode(String code) {
        return productRepository.findByCode(code).orElse(null);
    }

    public List<Product> findAll() {
        return productRepository.findAll();
    }

    public Product updateProduct(Long id, String nom, String description, BigDecimal prix) {
        Product product = findById(id);
        if (product != null) {
            product.setNom(nom);
            product.setDescription(description);
            product.setPrix(prix);
            return productRepository.save(product);
        }
        return null;
    }

    public Product updateStock(Long id, Integer stockActuel) {
        Product product = findById(id);
        if (product != null) {
            product.setStockActuel(stockActuel);
            return productRepository.save(product);
        }
        return null;
    }

    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }
}
