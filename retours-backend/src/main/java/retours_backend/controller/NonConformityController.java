package retours_backend.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import retours_backend.dto.NonConformityDTO;
import retours_backend.entity.NonConformity;
import retours_backend.entity.ProductReturn;
import retours_backend.enumeration.Severity;
import retours_backend.repository.ProductReturnRepository;
import retours_backend.service.NonConformityService;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/nonconformities")
@RequiredArgsConstructor
public class NonConformityController {

    private final NonConformityService nonConformityService;
    private final ProductReturnRepository productReturnRepository;

    static class CreateNonConformityRequest {
        private Long retourId;
        private String description;
        private Severity gravite;
        private String messageClient;

        public Long getRetourId() { return retourId; }
        public void setRetourId(Long retourId) { this.retourId = retourId; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public Severity getGravite() { return gravite; }
        public void setGravite(Severity gravite) { this.gravite = gravite; }
        public String getMessageClient() { return messageClient; }
        public void setMessageClient(String messageClient) { this.messageClient = messageClient; }
    }

    @PostMapping
    public ResponseEntity<?> createNonConformity(@RequestBody CreateNonConformityRequest req) {
        if (req.getRetourId() == null) return ResponseEntity.badRequest().body("retourId is required");
        if (req.getMessageClient() == null || req.getMessageClient().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("messageClient is required");
        }
        ProductReturn retour = productReturnRepository.findById(req.getRetourId()).orElse(null);
        if (retour == null) return ResponseEntity.badRequest().body("Return not found");

        NonConformity nc = new NonConformity();
        nc.setRetour(retour);
        nc.setDescription(req.getDescription());
        nc.setGravite(req.getGravite());
        nc.setMessageClient(req.getMessageClient().trim());

        NonConformity created = nonConformityService.createNonConformity(nc);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDTO(created));
    }

    @GetMapping("/retour/{retourId}")
    public ResponseEntity<List<NonConformityDTO>> getByRetour(@PathVariable Long retourId) {
        ProductReturn retour = productReturnRepository.findById(retourId).orElse(null);
        if (retour == null) return ResponseEntity.ok(List.of());
        List<NonConformityDTO> ncs = nonConformityService.findByRetour(retour).stream().map(this::toDTO).collect(Collectors.toList());
        return ResponseEntity.ok(ncs);
    }

    @GetMapping("/{id}")
    public ResponseEntity<NonConformityDTO> getNonConformityById(@PathVariable Long id) {
        NonConformity nc = nonConformityService.findById(id);
        return nc != null ? ResponseEntity.ok(toDTO(nc)) : ResponseEntity.notFound().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<NonConformityDTO> updateNonConformity(@PathVariable Long id, @RequestBody NonConformityDTO dto) {
        NonConformity updated = nonConformityService.updateNonConformity(id, dto.getDescription(), dto.getGravite(), dto.getMessageClient());
        return updated != null ? ResponseEntity.ok(toDTO(updated)) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNonConformity(@PathVariable Long id) {
        nonConformityService.deleteNonConformity(id);
        return ResponseEntity.noContent().build();
    }

    private NonConformityDTO toDTO(NonConformity nc) {
        return new NonConformityDTO(nc.getId(), nc.getRetour().getId(), nc.getDescription(), nc.getGravite(), nc.getMessageClient(), nc.getDateCreation(), nc.getDateModification());
    }
}
