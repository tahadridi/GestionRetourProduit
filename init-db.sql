-- Create Database
CREATE DATABASE retours_db;

-- Connect to the new database (in psql: \c retours_db)
-- For scripts, ensure you're running this part in retours_db

-- Create Enums as CHECK constraints
-- User Roles
-- Return Status
-- Severity
-- Notification Types  
-- Audit Actions

-- Users Table
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    nom VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('ADMIN', 'EMPLOYE_QUALITE', 'CLIENT')),
    actif BOOLEAN DEFAULT true,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_modification TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products Table
CREATE TABLE products (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(100) UNIQUE NOT NULL,
    nom VARCHAR(255) NOT NULL,
    description TEXT,
    prix NUMERIC(19,2) NOT NULL,
    stock_actuel INTEGER DEFAULT 0,
    image_url VARCHAR(500),
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Product Returns Table
CREATE TABLE product_returns (
    id BIGSERIAL PRIMARY KEY,
    numero_retour VARCHAR(100) UNIQUE NOT NULL,
    produit_id BIGINT NOT NULL,
    client_id BIGINT NOT NULL,
    raison TEXT NOT NULL,
    etat_traitement VARCHAR(50) NOT NULL CHECK (etat_traitement IN ('INITIE', 'EN_ATTENTE_QUALITE', 'APPROUVE', 'REJETE', 'TRAITE')),
    image_retour_url VARCHAR(500),
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_dernier_traitement TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (produit_id) REFERENCES products(id) ON DELETE RESTRICT,
    FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE RESTRICT
);

-- Non-Conformity Table
CREATE TABLE non_conformities (
    id BIGSERIAL PRIMARY KEY,
    description TEXT NOT NULL,
    gravite VARCHAR(50) NOT NULL CHECK (gravite IN ('BASSE', 'MOYENNE', 'HAUTE', 'CRITIQUE')),
    retour_id BIGINT NOT NULL,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_modification TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (retour_id) REFERENCES product_returns(id) ON DELETE CASCADE
);

-- Return History Table
CREATE TABLE return_histories (
    id BIGSERIAL PRIMARY KEY,
    retour_id BIGINT NOT NULL,
    action VARCHAR(50) NOT NULL CHECK (action IN ('CREATE', 'UPDATE', 'DELETE', 'SIGN_IN', 'SIGN_OUT')),
    employe_id BIGINT,
    commentaire TEXT,
    date_action TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (retour_id) REFERENCES product_returns(id) ON DELETE CASCADE,
    FOREIGN KEY (employe_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Audit Logs Table
CREATE TABLE audit_logs (
    id BIGSERIAL PRIMARY KEY,
    entite_type VARCHAR(100) NOT NULL,
    entite_id BIGINT NOT NULL,
    action VARCHAR(50) NOT NULL CHECK (action IN ('CREATE', 'UPDATE', 'DELETE', 'SIGN_IN', 'SIGN_OUT')),
    utilisateur_id BIGINT,
    adresse_ip VARCHAR(45),
    user_agent VARCHAR(500),
    anciennes_valeurs JSONB,
    nouvelles_valeurs JSONB,
    date_action TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    timestamp BIGINT,
    FOREIGN KEY (utilisateur_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Notifications Table
CREATE TABLE notifications (
    id BIGSERIAL PRIMARY KEY,
    utilisateur_id BIGINT NOT NULL,
    titre VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('INFO', 'SUCCESS', 'WARNING', 'ERROR')),
    retour_id BIGINT,
    lu BOOLEAN DEFAULT false,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_lecture TIMESTAMP,
    FOREIGN KEY (utilisateur_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (retour_id) REFERENCES product_returns(id) ON DELETE SET NULL
);

-- Create Indexes for better query performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_products_code ON products(code);
CREATE INDEX idx_returns_numero ON product_returns(numero_retour);
CREATE INDEX idx_returns_client ON product_returns(client_id);
CREATE INDEX idx_returns_status ON product_returns(etat_traitement);
CREATE INDEX idx_nonconformity_return ON non_conformities(retour_id);
CREATE INDEX idx_history_return ON return_histories(retour_id);
CREATE INDEX idx_history_action ON return_histories(action);
CREATE INDEX idx_audit_user ON audit_logs(utilisateur_id);
CREATE INDEX idx_audit_action ON audit_logs(action);
CREATE INDEX idx_audit_entity ON audit_logs(entite_type, entite_id);
CREATE INDEX idx_notifications_user ON notifications(utilisateur_id);
CREATE INDEX idx_notifications_read ON notifications(utilisateur_id, lu);

-- Insert Test Data

-- Admin User
INSERT INTO users (nom, email, password, role, actif) 
VALUES ('Admin User', 'admin@test.com', '$2a$10$N9qo8ucowan11als/Sj.N01b4vAJBn/Zxr6jzFCy3xjJ0wvdvVGbu', 'ADMIN', true);

-- Employee User
INSERT INTO users (nom, email, password, role, actif) 
VALUES ('Quality Employee', 'employe@test.com', '$2a$10$N9qo8ucowan11als/Sj.N01b4vAJBn/Zxr6jzFCy3xjJ0wvdvVGbu', 'EMPLOYE_QUALITE', true);

-- Client Users
INSERT INTO users (nom, email, password, role, actif) 
VALUES ('Client One', 'client1@test.com', '$2a$10$N9qo8ucowan11als/Sj.N01b4vAJBn/Zxr6jzFCy3xjJ0wvdvVGbu', 'CLIENT', true);

INSERT INTO users (nom, email, password, role, actif) 
VALUES ('Client Two', 'client2@test.com', '$2a$10$N9qo8ucowan11als/Sj.N01b4vAJBn/Zxr6jzFCy3xjJ0wvdvVGbu', 'CLIENT', true);

-- Sample Products
INSERT INTO products (code, nom, description, prix, stock_actuel) 
VALUES ('PROD-001', 'Laptop Dell XPS 13', 'High-performance ultrabook', 1299.99, 10);

INSERT INTO products (code, nom, description, prix, stock_actuel) 
VALUES ('PROD-002', 'Wireless Mouse', 'Bluetooth mouse with precision tracking', 49.99, 50);

INSERT INTO products (code, nom, description, prix, stock_actuel) 
VALUES ('PROD-003', 'USB-C Hub', 'Multi-port USB-C hub with 7 ports', 79.99, 25);

INSERT INTO products (code, nom, description, prix, stock_actuel) 
VALUES ('PROD-004', 'Mechanical Keyboard', 'RGB mechanical gaming keyboard', 149.99, 15);

-- Note: Password hash is for 'password' (bcrypt, cost 10)
-- To generate: use online bcrypt tool or Spring's BCryptPasswordEncoder
