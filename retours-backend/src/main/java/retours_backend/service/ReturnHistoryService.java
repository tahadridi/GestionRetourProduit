package retours_backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import retours_backend.entity.ProductReturn;
import retours_backend.entity.ReturnHistory;
import retours_backend.enumeration.AuditAction;
import retours_backend.repository.ReturnHistoryRepository;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ReturnHistoryService {

    private final ReturnHistoryRepository returnHistoryRepository;

    public ReturnHistory createHistory(ReturnHistory history) {
        return returnHistoryRepository.save(history);
    }

    public ReturnHistory findById(Long id) {
        return returnHistoryRepository.findById(id).orElse(null);
    }

    public List<ReturnHistory> findByRetour(ProductReturn retour) {
        return returnHistoryRepository.findByRetour(retour);
    }

    public List<ReturnHistory> findByAction(AuditAction action) {
        return returnHistoryRepository.findByAction(action);
    }

    public List<ReturnHistory> findAll() {
        return returnHistoryRepository.findAll();
    }

    public void deleteHistory(Long id) {
        returnHistoryRepository.deleteById(id);
    }
}
