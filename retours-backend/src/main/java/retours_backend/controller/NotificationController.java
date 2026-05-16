package retours_backend.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import retours_backend.dto.NotificationDTO;
import retours_backend.entity.Notification;
import retours_backend.service.NotificationService;
import retours_backend.service.UserService;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;
    private final UserService userService;

    @PostMapping
    public ResponseEntity<?> createNotification(@RequestBody Notification notification) {
        Notification created = notificationService.createNotification(notification);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDTO(created));
    }

    @GetMapping("/user/{userId}/all")
    @Transactional(readOnly = true)
    public ResponseEntity<List<NotificationDTO>> getAllNotificationsByUser(@PathVariable Long userId) {
        var user = userService.findById(userId);
        if (user == null) return ResponseEntity.ok(List.of());
        // Get all without pagination
        return ResponseEntity.ok(
            notificationService.findByUtilisateur(user, org.springframework.data.domain.Pageable.unpaged())
                .stream().map(this::toDTO).collect(java.util.stream.Collectors.toList())
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<NotificationDTO> getNotificationById(@PathVariable Long id) {
        Notification notification = notificationService.findById(id);
        return notification != null ? ResponseEntity.ok(toDTO(notification)) : ResponseEntity.notFound().build();
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<Page<NotificationDTO>> getNotificationsByUser(@PathVariable Long userId, Pageable pageable) {
        var user = userService.findById(userId);
        if (user == null) return ResponseEntity.notFound().build();
        Page<NotificationDTO> notifications = notificationService.findByUtilisateur(user, pageable).map(this::toDTO);
        return ResponseEntity.ok(notifications);
    }

    @GetMapping("/user/{userId}/unread")
    public ResponseEntity<Page<NotificationDTO>> getUnreadNotificationsByUser(@PathVariable Long userId, Pageable pageable) {
        var user = userService.findById(userId);
        if (user == null) return ResponseEntity.notFound().build();
        Page<NotificationDTO> notifications = notificationService.findUnreadByUtilisateur(user, pageable).map(this::toDTO);
        return ResponseEntity.ok(notifications);
    }

    @GetMapping("/user/{userId}/unread-count")
    public ResponseEntity<Long> countUnreadNotifications(@PathVariable Long userId) {
        var user = userService.findById(userId);
        if (user == null) return ResponseEntity.notFound().build();
        long count = notificationService.countUnreadNotifications(user);
        return ResponseEntity.ok(count);
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<NotificationDTO> markAsRead(@PathVariable Long id) {
        Notification updated = notificationService.markAsRead(id);
        return updated != null ? ResponseEntity.ok(toDTO(updated)) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNotification(@PathVariable Long id) {
        notificationService.deleteNotification(id);
        return ResponseEntity.noContent().build();
    }

    private NotificationDTO toDTO(Notification notification) {
        return new NotificationDTO(notification.getId(), notification.getUtilisateur().getId(), notification.getTitre(), notification.getMessage(), notification.getType(), notification.getRetour() != null ? notification.getRetour().getId() : null, notification.getLu(), notification.getDateCreation(), notification.getDateLecture());
    }
}
