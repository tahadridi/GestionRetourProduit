export interface User {
  id: number;
  nom: string;
  email: string;
  role: 'ADMIN' | 'EMPLOYE_QUALITE' | 'CLIENT';
  actif: boolean;
  dateCreation: string;
  dateModification?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
}

export interface RefreshRequest {
  refreshToken: string;
}

export interface Product {
  id: number;
  code: string;
  nom: string;
  description?: string;
  prix: number;
  stockActuel: number;
  imageUrl?: string;
  dateCreation: string;
}

export interface ProductReturn {
  id: number;
  numeroRetour: string;
  etatTraitement: 'INITIE' | 'EN_ATTENTE_QUALITE' | 'APPROUVE' | 'REJETE' | 'TRAITE';
  raison: string;
  imageRetourUrl?: string;
  dateCreation: string;
  dateDernierTraitement?: string;
}

export interface NonConformity {
  id: number;
  description: string;
  gravite: 'BASSE' | 'MOYENNE' | 'HAUTE' | 'CRITIQUE';
  dateCreation: string;
  dateModification: string;
}

export interface ReturnHistory {
  id: number;
  action: string;
  employe?: string;
  commentaire: string;
  dateAction: string;
}

export interface Notification {
  id: number;
  titre: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  lu: boolean;
  dateCreation: string;
  dateLecture?: string;
}

export interface AuditLog {
  id: number;
  entiteType: string;
  entiteId: number;
  action: string;
  utilisateur: string;
  adresseIp: string;
  userAgent: string;
  anciennesValeurs?: any;
  nouvellesValeurs?: any;
  dateAction: string;
  timestamp: string;
}
