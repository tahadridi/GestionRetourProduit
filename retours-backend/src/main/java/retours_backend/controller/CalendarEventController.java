package retours_backend.controller;

import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import retours_backend.entity.CalendarEvent;
import retours_backend.entity.User;
import retours_backend.repository.CalendarEventRepository;
import retours_backend.repository.UserRepository;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/calendar-events")
@RequiredArgsConstructor
public class CalendarEventController {

    private final CalendarEventRepository calendarEventRepository;
    private final UserRepository userRepository;

    @Data
    static class EventRequest {
        private Long userId;
        private String title;
        private String description;
        private String date;
        private String time;
    }

    @PostMapping
    public ResponseEntity<?> createEvent(@RequestBody EventRequest req) {
        User user = userRepository.findById(req.getUserId()).orElse(null);
        if (user == null) return ResponseEntity.badRequest().body("User not found");
        CalendarEvent event = new CalendarEvent();
        event.setUser(user);
        event.setTitle(req.getTitle());
        event.setDescription(req.getDescription());
        event.setDate(req.getDate());
        event.setTime(req.getTime());
        CalendarEvent saved = calendarEventRepository.save(event);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDTO(saved));
    }

    @GetMapping("/user/{userId}")
    @Transactional(readOnly = true)
    public ResponseEntity<List<Map<String, Object>>> getUserEvents(@PathVariable Long userId) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) return ResponseEntity.ok(List.of());
        List<Map<String, Object>> events = calendarEventRepository.findByUser(user)
            .stream().map(this::toDTO).collect(Collectors.toList());
        return ResponseEntity.ok(events);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEvent(@PathVariable Long id) {
        calendarEventRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private Map<String, Object> toDTO(CalendarEvent e) {
        return Map.of(
            "id", e.getId(),
            "title", e.getTitle(),
            "description", e.getDescription() != null ? e.getDescription() : "",
            "date", e.getDate(),
            "time", e.getTime() != null ? e.getTime() : ""
        );
    }
}
