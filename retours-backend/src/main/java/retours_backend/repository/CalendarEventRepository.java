package retours_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import retours_backend.entity.CalendarEvent;
import retours_backend.entity.User;

import java.util.List;

public interface CalendarEventRepository extends JpaRepository<CalendarEvent, Long> {
    List<CalendarEvent> findByUser(User user);
    List<CalendarEvent> findByUserAndDate(User user, String date);
}
