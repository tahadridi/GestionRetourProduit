# 🔄 Système de Gestion des Retours Produits (J2E Project)

## 📝 Description du projet
Ce projet est une application web professionnelle de gestion des retours produits et des réclamations clients. Elle permet aux clients d'acheter des produits, de déclarer des retours pour des produits défectueux et de soumettre des réclamations au service qualité. Les employés de la qualité peuvent ensuite traiter ces demandes via un tableau de bord dédié.

### Fonctionnalités clés :
- **Dashboard Client** : Suivi des produits, historique des retours et gestion des réclamations.
- **Dashboard Qualité** : Gestion centralisée des demandes, réponses aux clients et suivi des indicateurs clés.
- **Dashboard Admin** : Gestion des utilisateurs, du catalogue et des statistiques globales.
- **Catalogue de produits** : Navigation, achat et système d'avis clients.
- **Notifications** : Système d'alerte en temps réel pour le suivi des retours et réclamations.

## 🚀 Technologies utilisées

### Backend
- **Java 21** & **Spring Boot 3.4.3**
- **Spring Security** (Authentication JWT & CORS optimisé pour Cloud)
- **Spring Data JPA** / **PostgreSQL** (Cloud SQL)
- **Maven** (Gestionnaire de dépendances)

### Frontend
- **Angular 19** / **TypeScript**
- **Vanilla CSS** / **Lucide Icons**
- **Nginx** (Serveur de production et Proxy API)

## 🛠️ Architecture de Déploiement (Cloud GKE)

Le projet est conçu pour être déployé sur **Google Kubernetes Engine (GKE)** avec une base de données **Google Cloud SQL**.

### Structure Kubernetes (`/k8s`)
- `backend-deployment.yaml` : Deployment et Service ClusterIP pour le backend Spring Boot (avec sondes de santé).
- `frontend-deployment.yaml` : Deployment et Service LoadBalancer pour le frontend Angular.
- `secrets.yaml` : Gestion sécurisée des identifiants DB et de la clé JWT.

### Instructions de déploiement Cloud

#### 1. Préparer les images Docker
```bash
# Frontend
cd retours-frontend
docker build -t gcr.io/[PROJECT_ID]/j2e-frontend:latest .
docker push gcr.io/[PROJECT_ID]/j2e-frontend:latest

# Backend
cd retours-backend
docker build -t gcr.io/[PROJECT_ID]/backend:latest .
docker push gcr.io/[PROJECT_ID]/backend:latest
```

#### 2. Déployer sur GKE
```bash

# Déployer les services
kubectl apply -f k8s/backend-deployment.yaml
kubectl apply -f k8s/frontend-deployment.yaml
```

## 💻 Exécution locale (Développement)

### Prérequis
- Java 21+ / Node.js 22+
- Docker & Docker Compose

### Avec Docker Compose
```bash
docker-compose up --build
```
- **Frontend** : `http://localhost`
- **Backend API** : `http://localhost:8080`

### Sans Docker
- **Backend** : `cd retours-backend && ./mvnw spring-boot:run`
- **Frontend** : `cd retours-frontend && npm install && npm start`

---
*Note: Pour le déploiement Cloud, assurez-vous que `server.forward-headers-strategy: native` est activé dans le backend pour gérer correctement les proxys GKE.*
