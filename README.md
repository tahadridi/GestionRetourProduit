# 🔄 Système de Gestion des Retours Produits (J2E Project)

## 📝 Description du projet
Ce projet est une application web professionnelle de gestion des retours produits et des réclamations clients. Elle permet aux clients d'acheter des produits, de déclarer des retours pour des produits défectueux et de soumettre des réclamations au service qualité. Les employés de la qualité peuvent ensuite traiter ces demandes via un tableau de bord dédié.

### Fonctionnalités clés :
- **Dashboard Client** : Suivi des produits, historique des retours et gestion des réclamations .
- **Dashboard Qualité** : Gestion centralisée des demandes, réponses aux clients et suivi des indicateurs clés.
- **Catalogue de produits** : Navigation, achat et système d'avis clients.
- **Notifications** : Système d'alerte en temps réel pour le suivi des retours et reclamations.

## 🚀 Technologies utilisées

### Backend
- **Java 21** & **Spring Boot 3.4.3**
- **Spring Security** (Authentication & Autorisation)
- **Spring Data JPA** (Persistance des données)
- **PostgreSQL** (Base de données relationnelle)
- **Maven** (Gestionnaire de dépendances)

### Frontend
- **Angular 19**
- **TypeScript**
- **Vanilla CSS** (Design moderne et responsive)
- **Lucide Icons** / SVGs personnalisés

## 🛠️ Instructions d'installation et d'exécution

### Prérequis
- Java 21+
- Node.js 22+
- PostgreSQL installé ou Docker

### Exécution locale (Sans Docker)

#### 1. Backend
```bash
cd retours-backend
./mvnw clean spring-boot:run
```
Le backend sera disponible sur : `http://localhost:8080`

#### 2. Frontend
```bash
cd retours-frontend
npm install
npm start
```
L'application sera disponible sur : `http://localhost:4200`

### Exécution avec Docker (Recommandé)

Le projet inclut une configuration **Docker Compose** pour déployer l'ensemble de la stack (Base de données, Backend, Frontend) en une seule commande.

```bash
# À la racine du projet
docker-compose up --build
```

- **Frontend** : `http://localhost`
- **Backend API** : `http://localhost:8080`
- **Base de données** : Port `5432`

---
*Note: Assurez-vous que le port 80, 8080 et 5432 sont libres avant de lancer Docker Compose.*
