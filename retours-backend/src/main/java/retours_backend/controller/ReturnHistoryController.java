package retours_backend.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import retours_backend.dto.ReturnHistoryDTO;
import retours_backend.entity.ReturnHistory;
import retours_backend.enumeration.AuditAction;
import retours_backend.service.ReturnHistoryService;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/return-history")
@RequiredArgsConstructor
public class ReturnHistoryController {

    private final ReturnHistoryService returnHistoryService;

    @PostMapping
    public ResponseEntity<ReturnHistoryDTO> createHistory(@RequestBody ReturnHistory history) {
        ReturnHistory created = returnHistoryService.createHistory(history);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDTO(created));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ReturnHistoryDTO> getHistoryById(@PathVariable Long id) {
        ReturnHistory history = returnHistoryService.findById(id);
        return history != null ? ResponseEntity.ok(toDTO(history)) : ResponseEntity.notFound().build();
    }

    @GetMapping("/action/{action}")
    public ResponseEntity<List<ReturnHistoryDTO>> getHistoriesByAction(@PathVariable AuditAction action) {
        List<ReturnHistoryDTO> histories = returnHistoryService.findByAction(action).stream().map(this::toDTO).collect(Collectors.toList());
        return ResponseEntity.ok(histories);
    }

    @GetMapping
    public ResponseEntity<List<ReturnHistoryDTO>> getAllHistories() {
        List<ReturnHistoryDTO> histories = returnHistoryService.findAll().stream().map(this::toDTO).collect(Collectors.toList());
        return ResponseEntity.ok(histories);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteHistory(@PathVariable Long id) {
        returnHistoryService.deleteHistory(id);
        return ResponseEntity.noContent().build();
    }

    private ReturnHistoryDTO toDTO(ReturnHistory history) {
        return new ReturnHistoryDTO(history.getId(), history.getRetour().getId(), history.getAction(), history.getEmploye() != null ? history.getEmploye().getId() : null, history.getCommentaire(), history.getDateAction());
    }
}
