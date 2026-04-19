package retours_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import retours_backend.enumeration.NotificationType;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NotificationDTO {
    private Long id;
    private Long utilisateurId;
    private String titre;
    private String message;
    private NotificationType type;
    private Long retourId;
    private Boolean lu;
    private LocalDateTime dateCreation;
    private LocalDateTime dateLecture;
}
