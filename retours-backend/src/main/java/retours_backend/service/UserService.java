package retours_backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import retours_backend.entity.User;
import retours_backend.enumeration.UserRole;
import retours_backend.repository.UserRepository;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class UserService implements UserDetailsService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public User createUser(String nom, String email, String password, UserRole role) {
        User user = new User();
        user.setNom(nom);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(role);
        user.setActif(true);
        return userRepository.save(user);
    }

    public User createUser(String email, String nom, String password) {
        return createUser(nom, email, password, UserRole.CLIENT);
    }

    public User findById(Long id) {
        return userRepository.findById(id).orElse(null);
    }

    public User findByEmail(String email) {
        return userRepository.findByEmail(email).orElse(null);
    }

    public List<User> findByRole(UserRole role) {
        return userRepository.findByRole(role);
    }

    public List<User> findAll() {
        return userRepository.findAll();
    }

    public User updateUser(Long id, String nom, String email) {
        User user = findById(id);
        if (user != null) {
            user.setNom(nom);
            user.setEmail(email);
            return userRepository.save(user);
        }
        return null;
    }

    public User toggleUserActif(Long id) {
        User user = findById(id);
        if (user != null) {
            user.setActif(!user.getActif());
            return userRepository.save(user);
        }
        return null;
    }

    public void deactivateUser(Long id) {
        User user = findById(id);
        if (user != null) {
            user.setActif(false);
            userRepository.save(user);
        }
    }

    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + email));
    }
}
