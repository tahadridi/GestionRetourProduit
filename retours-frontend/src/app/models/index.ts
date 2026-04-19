export interface User {
  id: number;
  nom: string;
  email: string;
  role: 'ADMIN' | 'EMPLOYE_QUALITE' | 'CLIENT';
  actif: boolean;
  dateCreation: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
}

export interface ProductReturn {
  id: number;
  numeroRetour: string;
  etatTraitement: 'INITIE' | 'EN_ATTENTE_QUALITE' | 'APPROUVE' | 'REJETE' | 'TRAITE';
  raison: string;
  dateCreation: string;
}

export interface Notification {
  id: number;
  titre: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  lu: boolean;
  dateCreation: string;
}

export interface Product {
  id: number;
  code: string;
  nom: string;
  prix: number;
  stockActuel: number;
}
