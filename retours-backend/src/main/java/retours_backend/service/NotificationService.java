package retours_backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import retours_backend.entity.Notification;
import retours_backend.entity.User;
import retours_backend.repository.NotificationRepository;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Transactional
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public Notification createNotification(Notification notification) {
        return notificationRepository.save(notification);
    }

    public Notification findById(Long id) {
        return notificationRepository.findById(id).orElse(null);
    }

    public Page<Notification> findByUtilisateur(User utilisateur, Pageable pageable) {
        return notificationRepository.findByUtilisateur(utilisateur, pageable);
    }

    public Page<Notification> findUnreadByUtilisateur(User utilisateur, Pageable pageable) {
        return notificationRepository.findByUtilisateurAndLu(utilisateur, false, pageable);
    }

    public long countUnreadNotifications(User utilisateur) {
        return notificationRepository.countByUtilisateurAndLu(utilisateur, false);
    }

    public Notification markAsRead(Long id) {
        Notification notification = findById(id);
        if (notification != null) {
            notification.setLu(true);
            notification.setDateLecture(LocalDateTime.now());
            return notificationRepository.save(notification);
        }
        return null;
    }

    public void deleteNotification(Long id) {
        notificationRepository.deleteById(id);
    }
}
