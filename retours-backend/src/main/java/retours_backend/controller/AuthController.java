package retours_backend.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import retours_backend.config.JwtTokenProvider;
import retours_backend.entity.User;
import retours_backend.enumeration.UserRole;
import retours_backend.service.UserService;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentification", description = "Endpoints de connexion, inscription et gestion des tokens")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final UserService userService;

    @Operation(summary = "Connexion", description = "Authentifie un utilisateur et retourne les tokens JWT")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Connexion réussie"),
        @ApiResponse(responseCode = "401", description = "Identifiants invalides")
    })
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = (User) authentication.getPrincipal();
        String accessToken = jwtTokenProvider.generateAccessToken(user);
        String refreshToken = jwtTokenProvider.generateRefreshToken(user);

        return ResponseEntity.ok(new LoginResponse(accessToken, refreshToken, user.getEmail()));
    }

    @Operation(summary = "Inscription", description = "Crée un nouveau compte utilisateur")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Compte créé avec succès"),
        @ApiResponse(responseCode = "409", description = "Email déjà utilisé")
    })
    @PostMapping("/signup")
    public ResponseEntity<LoginResponse> signup(@Valid @RequestBody SignupRequest request) {
        if (userService.findByEmail(request.getEmail()) != null) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }

        UserRole role = request.getRole() != null ? request.getRole() : UserRole.CLIENT;
        User user = userService.createUser(request.getNom(), request.getEmail(), request.getPassword(), role);

        String accessToken = jwtTokenProvider.generateAccessToken(user);
        String refreshToken = jwtTokenProvider.generateRefreshToken(user);

        return ResponseEntity.ok(new LoginResponse(accessToken, refreshToken, user.getEmail()));
    }

    @Operation(summary = "Rafraîchir le token", description = "Génère un nouveau token d'accès à partir du refresh token")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Token rafraîchi"),
        @ApiResponse(responseCode = "401", description = "Refresh token invalide ou expiré")
    })
    @PostMapping("/refresh")
    public ResponseEntity<RefreshResponse> refresh(@Valid @RequestBody RefreshRequest request) {
        if (!jwtTokenProvider.validateToken(request.getRefreshToken())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        String email = jwtTokenProvider.getEmailFromToken(request.getRefreshToken());
        User user = userService.findByEmail(email);
        if (user == null || !user.getActif()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        String newAccessToken = jwtTokenProvider.generateAccessToken(user);
        return ResponseEntity.ok(new RefreshResponse(newAccessToken));
    }

    @Operation(summary = "Déconnexion")
    @PostMapping("/logout")
    public ResponseEntity<Void> logout() {
        return ResponseEntity.noContent().build();
    }

    @Data
    public static class LoginRequest {
        @NotBlank(message = "L'email est obligatoire")
        @Email(message = "Format d'email invalide")
        private String email;

        @NotBlank(message = "Le mot de passe est obligatoire")
        private String password;
    }

    @Data
    public static class SignupRequest {
        @NotBlank(message = "L'email est obligatoire")
        @Email(message = "Format d'email invalide")
        private String email;

        @NotBlank(message = "Le nom est obligatoire")
        private String nom;

        @NotBlank(message = "Le mot de passe est obligatoire")
        private String password;

        private UserRole role;
    }

    @Data
    public static class LoginResponse {
        private String accessToken;
        private String refreshToken;
        private String email;

        public LoginResponse(String accessToken, String refreshToken, String email) {
            this.accessToken = accessToken;
            this.refreshToken = refreshToken;
            this.email = email;
        }
    }

    @Data
    public static class RefreshRequest {
        @NotBlank(message = "Le refresh token est obligatoire")
        private String refreshToken;
    }

    @Data
    public static class RefreshResponse {
        private String accessToken;

        public RefreshResponse(String accessToken) {
            this.accessToken = accessToken;
        }
    }
}
