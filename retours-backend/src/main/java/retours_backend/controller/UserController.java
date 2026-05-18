package retours_backend.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import retours_backend.dto.UserDTO;
import retours_backend.entity.User;
import retours_backend.enumeration.UserRole;
import retours_backend.service.UserService;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "Utilisateurs", description = "Gestion des utilisateurs")
public class UserController {

    private final UserService userService;

    @Operation(summary = "Obtenir l'utilisateur connecté (depuis le token JWT)")
    @GetMapping("/me")
    public ResponseEntity<UserDTO> getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof User)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        User user = (User) auth.getPrincipal();
        return ResponseEntity.ok(toDTO(user));
    }

    @Operation(summary = "Créer un utilisateur")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Utilisateur créé"),
        @ApiResponse(responseCode = "400", description = "Données invalides")
    })
    @PostMapping
    public ResponseEntity<UserDTO> createUser(@Valid @RequestBody UserDTO userDTO) {
        User user = userService.createUser(userDTO.getNom(), userDTO.getEmail(), "password", userDTO.getRole());
        return ResponseEntity.status(HttpStatus.CREATED).body(toDTO(user));
    }

    @Operation(summary = "Obtenir un utilisateur par ID")
    @GetMapping("/{id}")
    public ResponseEntity<UserDTO> getUserById(@PathVariable Long id) {
        User user = userService.findById(id);
        return user != null ? ResponseEntity.ok(toDTO(user)) : ResponseEntity.notFound().build();
    }

    @Operation(summary = "Obtenir un utilisateur par email")
    @GetMapping("/email/{email}")
    public ResponseEntity<UserDTO> getUserByEmail(@PathVariable String email) {
        User user = userService.findByEmail(email);
        return user != null ? ResponseEntity.ok(toDTO(user)) : ResponseEntity.notFound().build();
    }

    @Operation(summary = "Lister les utilisateurs par rôle")
    @GetMapping("/role/{role}")
    public ResponseEntity<List<UserDTO>> getUsersByRole(@PathVariable UserRole role) {
        List<UserDTO> users = userService.findByRole(role).stream().map(this::toDTO).collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @Operation(summary = "Lister tous les utilisateurs")
    @GetMapping
    public ResponseEntity<List<UserDTO>> getAllUsers() {
        List<UserDTO> users = userService.findAll().stream().map(this::toDTO).collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @Operation(summary = "Mettre à jour un utilisateur")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Utilisateur mis à jour"),
        @ApiResponse(responseCode = "400", description = "Données invalides"),
        @ApiResponse(responseCode = "404", description = "Utilisateur non trouvé")
    })
    @PutMapping("/{id}")
    public ResponseEntity<UserDTO> updateUser(@PathVariable Long id, @Valid @RequestBody UserDTO userDTO) {
        User user = userService.updateUser(id, userDTO.getNom(), userDTO.getEmail());
        return user != null ? ResponseEntity.ok(toDTO(user)) : ResponseEntity.notFound().build();
    }

    @Operation(summary = "Activer/Désactiver un utilisateur")
    @PutMapping("/{id}/deactivate")
    public ResponseEntity<UserDTO> toggleUserActif(@PathVariable Long id) {
        User user = userService.toggleUserActif(id);
        return user != null ? ResponseEntity.ok(toDTO(user)) : ResponseEntity.notFound().build();
    }

    @Operation(summary = "Supprimer un utilisateur")
    @ApiResponse(responseCode = "204", description = "Utilisateur supprimé")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    private UserDTO toDTO(User user) {
        return new UserDTO(user.getId(), user.getNom(), user.getEmail(), user.getRole(), user.getActif(), user.getDateCreation(), user.getDateModification());
    }
}
