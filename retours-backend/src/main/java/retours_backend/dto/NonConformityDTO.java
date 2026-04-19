package retours_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import retours_backend.enumeration.Severity;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NonConformityDTO {
    private Long id;
    private Long retourId;
    private String description;
    private Severity gravite;
    private LocalDateTime dateCreation;
    private LocalDateTime dateModification;
}
