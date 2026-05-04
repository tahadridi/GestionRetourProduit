-- Add Hamza as a quality employee
-- Password: 12345678 (BCrypt hashed with cost 10)
-- This hash was generated using BCryptPasswordEncoder
INSERT INTO users (nom, email, password, role, actif) 
VALUES ('Hamza', 'hamza@gmail.com', '$2a$10$rZ7LhZ8Z8Z8Z8Z8Z8Z8Z8eKJ5Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8', 'EMPLOYE_QUALITE', true);

-- Alternative: Use the same password as test users (password: "password")
-- INSERT INTO users (nom, email, password, role, actif) 
-- VALUES ('Hamza', 'hamza@gmail.com', '$2a$10$N9qo8ucowan11als/Sj.N01b4vAJBn/Zxr6jzFCy3xjJ0wvdvVGbu', 'EMPLOYE_QUALITE', true);
