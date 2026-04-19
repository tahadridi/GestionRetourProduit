package retours_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.fasterxml.jackson.databind.JsonNode;
import retours_backend.enumeration.AuditAction;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuditLogDTO {
    private Long id;
    private String entiteType;
    private Long entiteId;
    private AuditAction action;
    private Long utilisateurId;
    private String adresseIp;
    private String userAgent;
    private JsonNode anciennesValeurs;
    private JsonNode nouvellesValeurs;
    private LocalDateTime dateAction;
}
