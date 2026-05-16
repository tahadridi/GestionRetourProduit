import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ReclamationDTO {
  id: number;
  clientId: number;
  clientNom: string;
  sujet: string;
  description: string;
  statut: 'OUVERTE' | 'EN_COURS' | 'RESOLUE' | 'FERMEE';
  dateCreation: string;
  reponse?: string;
}

@Injectable({ providedIn: 'root' })
export class ReclamationService {
  private base = '/api/reclamations';

  constructor(private http: HttpClient) {}

  create(clientId: number, sujet: string, description: string): Observable<ReclamationDTO> {
    return this.http.post<ReclamationDTO>(this.base, { clientId, sujet, description });
  }

  getAll(): Observable<ReclamationDTO[]> {
    return this.http.get<ReclamationDTO[]>(this.base);
  }

  getClientReclamations(clientId: number): Observable<ReclamationDTO[]> {
    return this.http.get<ReclamationDTO[]>(`${this.base}/client/${clientId}`);
  }

  updateStatut(id: number, statut: string, reponse?: string): Observable<ReclamationDTO> {
    let url = `${this.base}/${id}/statut?statut=${statut}`;
    if (reponse) url += `&reponse=${encodeURIComponent(reponse)}`;
    return this.http.put<ReclamationDTO>(url, {});
  }
}
