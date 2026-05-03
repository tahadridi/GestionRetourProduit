package retours_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import retours_backend.entity.OrderItem;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    boolean existsByOrder_OrderIdAndOrder_Client_IdAndProduct_Code(String orderId, Long clientId, String productCode);
}
