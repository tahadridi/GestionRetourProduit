package retours_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import retours_backend.entity.Reclamation;
import retours_backend.entity.User;

import java.util.List;

public interface ReclamationRepository extends JpaRepository<Reclamation, Long> {
    List<Reclamation> findByClient(User client);
    List<Reclamation> findByStatut(Reclamation.ReclamationStatus statut);
}
