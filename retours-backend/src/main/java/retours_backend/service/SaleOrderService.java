package retours_backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import retours_backend.dto.PurchaseItemRequest;
import retours_backend.dto.SaleOrderRequest;
import retours_backend.entity.OrderItem;
import retours_backend.entity.Product;
import retours_backend.entity.SaleOrder;
import retours_backend.entity.User;
import retours_backend.repository.OrderItemRepository;
import retours_backend.repository.ProductRepository;
import retours_backend.repository.SaleOrderRepository;
import retours_backend.repository.UserRepository;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class SaleOrderService {

    private final SaleOrderRepository saleOrderRepository;
    private final OrderItemRepository orderItemRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public SaleOrder createOrder(SaleOrderRequest request) {
        User client = userRepository.findById(request.getClientId())
                .orElseThrow(() -> new IllegalArgumentException("Client introuvable"));

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new IllegalArgumentException("Aucun produit à commander");
        }

        SaleOrder order = new SaleOrder();
        order.setOrderId((request.getOrderId() == null || request.getOrderId().isBlank())
            ? "ORD-" + System.currentTimeMillis()
            : request.getOrderId());
        order.setClient(client);
        order.setDateCreation(request.getOrderDate() != null ? request.getOrderDate() : LocalDateTime.now());

        SaleOrder savedOrder = saleOrderRepository.save(order);

        List<OrderItem> items = new ArrayList<>();
        for (PurchaseItemRequest itemRequest : request.getItems()) {
            Product product = productRepository.findByCode(itemRequest.getProductCode())
                    .orElseThrow(() -> new IllegalArgumentException("Produit introuvable: " + itemRequest.getProductCode()));

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(savedOrder);
            orderItem.setProduct(product);
            orderItem.setQuantity(itemRequest.getQuantity() != null && itemRequest.getQuantity() > 0 ? itemRequest.getQuantity() : 1);
            items.add(orderItem);
        }

        orderItemRepository.saveAll(items);
        savedOrder.setItems(items);
        return savedOrder;
    }
}
