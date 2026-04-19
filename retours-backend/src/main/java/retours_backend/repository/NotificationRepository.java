package retours_backend.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import retours_backend.entity.Notification;
import retours_backend.entity.User;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    Page<Notification> findByUtilisateur(User utilisateur, Pageable pageable);
    Page<Notification> findByUtilisateurAndLu(User utilisateur, Boolean lu, Pageable pageable);
    long countByUtilisateurAndLu(User utilisateur, Boolean lu);
}
