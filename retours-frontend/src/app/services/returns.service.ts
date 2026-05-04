import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CreateReturnPayload {
  numeroRetour?: string;
  produit: { id: number } | number;
  client: { id: number } | number;
  raison: string;
  imageRetourUrl?: string;
}

@Injectable({ providedIn: 'root' })
export class ReturnsService {
  private base = '/api/returns';

  constructor(private http: HttpClient) {}

  getAll(): Observable<any[]> {
    return this.http.get<any[]>(this.base);
  }

  create(payload: CreateReturnPayload): Observable<any> {
    return this.http.post<any>(this.base, payload);
  }
}
