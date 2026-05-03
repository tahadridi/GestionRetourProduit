package retours_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SaleOrderDTO {
    private Long id;
    private String orderId;
    private Long clientId;
    private LocalDateTime dateCreation;
    private List<PurchaseItemRequest> items;
}
