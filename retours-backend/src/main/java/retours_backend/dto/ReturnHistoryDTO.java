package retours_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import retours_backend.enumeration.AuditAction;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReturnHistoryDTO {
    private Long id;
    private Long retourId;
    private AuditAction action;
    private Long employeId;
    private String commentaire;
    private LocalDateTime dateAction;
}
