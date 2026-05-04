import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export type Severity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface NonConformity {
  id?: number;
  retourId: number;
  description: string;
  gravite: Severity;
  dateCreation?: string;
  dateModification?: string;
}

@Injectable({ providedIn: 'root' })
export class NonConformityService {
  private base = '/api/nonconformities';

  constructor(private http: HttpClient) {}

  create(nc: NonConformity): Observable<NonConformity> {
    return this.http.post<NonConformity>(this.base, nc);
  }

  getById(id: number): Observable<NonConformity> {
    return this.http.get<NonConformity>(`${this.base}/${id}`);
  }

  getBySeverity(severity: Severity): Observable<NonConformity[]> {
    return this.http.get<NonConformity[]>(`${this.base}/gravite/${severity}`);
  }

  update(id: number, nc: Partial<NonConformity>): Observable<NonConformity> {
    return this.http.put<NonConformity>(`${this.base}/${id}`, nc);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
