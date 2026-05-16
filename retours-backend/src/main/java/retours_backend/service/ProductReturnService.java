package retours_backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import retours_backend.entity.ProductReturn;
import retours_backend.entity.User;
import retours_backend.enumeration.ReturnStatus;
import retours_backend.repository.ProductReturnRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductReturnService {

    private final ProductReturnRepository productReturnRepository;

    public ProductReturn createReturn(ProductReturn productReturn) {
        productReturn.setNumeroRetour(generateReturnNumber());
        productReturn.setEtatTraitement(ReturnStatus.INITIE);
        return productReturnRepository.save(productReturn);
    }

    public ProductReturn findById(Long id) {
        return productReturnRepository.findByIdWithDetails(id).orElse(null);
    }

    public List<ProductReturn> findAll() {
        return productReturnRepository.findAllWithDetails();
    }

    public ProductReturn findByNumeroRetour(String numeroRetour) {
        return productReturnRepository.findByNumeroRetour(numeroRetour).orElse(null);
    }

    public Page<ProductReturn> findByStatus(ReturnStatus status, Pageable pageable) {
        return productReturnRepository.findByEtatTraitement(status, pageable);
    }

    public Page<ProductReturn> findByClient(User client, Pageable pageable) {
        return productReturnRepository.findByClient(client, pageable);
    }

    public Page<ProductReturn> findByDateRange(LocalDateTime start, LocalDateTime end, Pageable pageable) {
        return productReturnRepository.findByDateCreationBetween(start, end, pageable);
    }

    public ProductReturn updateStatus(Long id, ReturnStatus status) {
        ProductReturn productReturn = findById(id);
        if (productReturn == null) return null;

        // Final statuses cannot be changed
        ReturnStatus current = productReturn.getEtatTraitement();
        if (current == ReturnStatus.APPROUVE || current == ReturnStatus.REJETE) {
            throw new IllegalStateException(
                "Ce retour est déjà " + current.name().toLowerCase() + " et ne peut plus être modifié."
            );
        }

        productReturn.setEtatTraitement(status);
        productReturn.setDateDernierTraitement(LocalDateTime.now());
        return productReturnRepository.save(productReturn);
    }

    public void deleteReturn(Long id) {
        productReturnRepository.deleteById(id);
    }

    private String generateReturnNumber() {
        return "RET-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 8);
    }
}
