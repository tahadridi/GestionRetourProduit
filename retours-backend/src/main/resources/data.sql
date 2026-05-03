-- Insert test users
-- Password for all: 12345678 (BCrypt hash)
INSERT INTO "user" (email, nom, password, role, actif, date_creation, date_modification) VALUES
('taha@admin.com', 'Taha Admin', '$2a$10$c77WkZRSWDi7CAt//7BaGu1sT/gccJpRfIL7vbp5bSU4LwSoyzppm', 'ADMIN', true, NOW(), NOW()),
('employee@test.com', 'Employee Test', '$2a$10$c77WkZRSWDi7CAt//7BaGu1sT/gccJpRfIL7vbp5bSU4LwSoyzppm', 'EMPLOYE_QUALITE', true, NOW(), NOW()),
('client@test.com', 'Client Test', '$2a$10$c77WkZRSWDi7CAt//7BaGu1sT/gccJpRfIL7vbp5bSU4LwSoyzppm', 'CLIENT', true, NOW(), NOW());

-- Insert test products
INSERT INTO product (code, nom, description, prix, stock_actuel, date_creation) VALUES
('PROD001', 'Laptop', 'High performance laptop', 1299.99, 10, NOW()),
('PROD002', 'Mouse', 'Wireless mouse', 29.99, 50, NOW()),
('PROD003', 'Keyboard', 'Mechanical keyboard', 89.99, 30, NOW()),
('PROD004', 'Monitor', '27 inch display', 399.99, 15, NOW());
