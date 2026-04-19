package retours_backend.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import retours_backend.dto.NonConformityDTO;
import retours_backend.entity.NonConformity;
import retours_backend.enumeration.Severity;
import retours_backend.service.NonConformityService;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/nonconformities")
@RequiredArgsConstructor
public class NonConformityController {

    private final NonConformityService nonConformityService;

    @PostMapping
    public ResponseEntity<NonConformityDTO> createNonConformity(@RequestBody NonConformity nonConformity) {
        NonConformity created = nonConformityService.createNonConformity(nonConformity);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDTO(created));
    }

    @GetMapping("/{id}")
    public ResponseEntity<NonConformityDTO> getNonConformityById(@PathVariable Long id) {
        NonConformity nc = nonConformityService.findById(id);
        return nc != null ? ResponseEntity.ok(toDTO(nc)) : ResponseEntity.notFound().build();
    }

    @GetMapping("/gravite/{gravite}")
    public ResponseEntity<List<NonConformityDTO>> getNonConformitiesByGravite(@PathVariable Severity gravite) {
        List<NonConformityDTO> ncs = nonConformityService.findByGravite(gravite).stream().map(this::toDTO).collect(Collectors.toList());
        return ResponseEntity.ok(ncs);
    }

    @PutMapping("/{id}")
    public ResponseEntity<NonConformityDTO> updateNonConformity(@PathVariable Long id, @RequestBody NonConformityDTO dto) {
        NonConformity updated = nonConformityService.updateNonConformity(id, dto.getDescription(), dto.getGravite());
        return updated != null ? ResponseEntity.ok(toDTO(updated)) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNonConformity(@PathVariable Long id) {
        nonConformityService.deleteNonConformity(id);
        return ResponseEntity.noContent().build();
    }

    private NonConformityDTO toDTO(NonConformity nc) {
        return new NonConformityDTO(nc.getId(), nc.getRetour().getId(), nc.getDescription(), nc.getGravite(), nc.getDateCreation(), nc.getDateModification());
    }
}
