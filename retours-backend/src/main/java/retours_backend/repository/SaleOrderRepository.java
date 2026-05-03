package retours_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import retours_backend.entity.SaleOrder;

import java.util.Optional;

public interface SaleOrderRepository extends JpaRepository<SaleOrder, Long> {
    Optional<SaleOrder> findByOrderId(String orderId);
}
