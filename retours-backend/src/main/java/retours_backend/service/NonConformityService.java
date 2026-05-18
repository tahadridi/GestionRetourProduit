package retours_backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import retours_backend.entity.NonConformity;
import retours_backend.entity.ProductReturn;
import retours_backend.enumeration.Severity;
import retours_backend.repository.NonConformityRepository;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class NonConformityService {

    private final NonConformityRepository nonConformityRepository;

    public NonConformity createNonConformity(NonConformity nonConformity) {
        return nonConformityRepository.save(nonConformity);
    }

    public NonConformity findById(Long id) {
        return nonConformityRepository.findById(id).orElse(null);
    }

    public List<NonConformity> findByRetour(ProductReturn retour) {
        return nonConformityRepository.findByRetour(retour);
    }

    public List<NonConformity> findByGravite(Severity gravite) {
        return nonConformityRepository.findByGravite(gravite);
    }

    public NonConformity updateNonConformity(Long id, String description, Severity gravite, String messageClient) {
        NonConformity nc = findById(id);
        if (nc != null) {
            nc.setDescription(description);
            nc.setGravite(gravite);
            nc.setMessageClient(messageClient);
            return nonConformityRepository.save(nc);
        }
        return null;
    }

    public void deleteNonConformity(Long id) {
        nonConformityRepository.deleteById(id);
    }
}
