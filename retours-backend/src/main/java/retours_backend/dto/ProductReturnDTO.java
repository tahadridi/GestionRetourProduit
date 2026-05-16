package retours_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import retours_backend.enumeration.ReturnStatus;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductReturnDTO {
    private Long id;
    private String numeroRetour;
    private Long productId;
    private String productNom;
    private String productCode;
    private Long clientId;
    private String clientNom;
    private String raison;
    private ReturnStatus etatTraitement;
    private String imageRetourUrl;
    private LocalDateTime dateCreation;
    private LocalDateTime dateDernierTraitement;
}
