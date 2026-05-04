package retours_backend.util;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

/**
 * Utility class to generate BCrypt password hashes
 * Run this class to generate hashed passwords for database insertion
 */
public class PasswordHashGenerator {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        
        // Generate hash for password "12345678"
        String password = "12345678";
        String hashedPassword = encoder.encode(password);
        
        System.out.println("Password: " + password);
        System.out.println("BCrypt Hash: " + hashedPassword);
        System.out.println("\nSQL Insert Statement:");
        System.out.println("INSERT INTO users (nom, email, password, role, actif) VALUES");
        System.out.println("('Hamza', 'hamza@gmail.com', '" + hashedPassword + "', 'EMPLOYE_QUALITE', true);");
    }
}
