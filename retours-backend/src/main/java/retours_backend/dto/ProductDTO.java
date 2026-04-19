package retours_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductDTO {
    private Long id;
    private String code;
    private String nom;
    private String description;
    private BigDecimal prix;
    private Integer stockActuel;
    private String imageUrl;
    private LocalDateTime dateCreation;
}
