import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export type AuditAction = 'CREATED' | 'UPDATED' | 'VALIDATED' | 'REJECTED' | 'PROCESSED' | 'DELETED';

export interface ReturnHistory {
  id?: number;
  retourId: number;
  action: AuditAction;
  employeId?: number;
  commentaire?: string;
  dateAction?: string;
}

@Injectable({ providedIn: 'root' })
export class ReturnHistoryService {
  private base = '/api/return-history';

  constructor(private http: HttpClient) {}

  create(history: ReturnHistory): Observable<ReturnHistory> {
    return this.http.post<ReturnHistory>(this.base, history);
  }

  getById(id: number): Observable<ReturnHistory> {
    return this.http.get<ReturnHistory>(`${this.base}/${id}`);
  }

  getByAction(action: AuditAction): Observable<ReturnHistory[]> {
    return this.http.get<ReturnHistory[]>(`${this.base}/action/${action}`);
  }

  getAll(): Observable<ReturnHistory[]> {
    return this.http.get<ReturnHistory[]>(this.base);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
