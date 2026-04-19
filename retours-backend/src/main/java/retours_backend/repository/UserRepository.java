package retours_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import retours_backend.entity.User;
import retours_backend.enumeration.UserRole;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    List<User> findByRole(UserRole role);
    List<User> findByActif(Boolean actif);
}
