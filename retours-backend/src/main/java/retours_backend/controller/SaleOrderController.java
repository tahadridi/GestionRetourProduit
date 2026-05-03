package retours_backend.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import retours_backend.dto.PurchaseItemRequest;
import retours_backend.dto.SaleOrderDTO;
import retours_backend.dto.SaleOrderRequest;
import retours_backend.entity.OrderItem;
import retours_backend.entity.SaleOrder;
import retours_backend.service.SaleOrderService;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class SaleOrderController {

    private final SaleOrderService saleOrderService;

    @PostMapping
    public ResponseEntity<SaleOrderDTO> createOrder(@RequestBody SaleOrderRequest request) {
        SaleOrder created = saleOrderService.createOrder(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDTO(created));
    }

    private SaleOrderDTO toDTO(SaleOrder order) {
        List<PurchaseItemRequest> items = order.getItems() == null ? List.of() : order.getItems().stream()
                .map(this::toItemRequest)
                .toList();
        return new SaleOrderDTO(order.getId(), order.getOrderId(), order.getClient().getId(), order.getDateCreation(), items);
    }

    private PurchaseItemRequest toItemRequest(OrderItem item) {
        return new PurchaseItemRequest(item.getProduct().getCode(), item.getQuantity());
    }
}
