import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ProductReturn } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ReturnsService {
  private apiUrl = 'http://localhost:8080/api/returns';

  constructor(private http: HttpClient) {}

  getAll(page = 0, size = 10): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<any>(this.apiUrl, { params });
  }

  getById(id: number): Observable<ProductReturn> {
    return this.http.get<ProductReturn>(`${this.apiUrl}/${id}`);
  }

  getByNumero(numero: string): Observable<ProductReturn> {
    return this.http.get<ProductReturn>(`${this.apiUrl}/numero/${numero}`);
  }

  getByStatus(status: string, page = 0, size = 10): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<any>(`${this.apiUrl}/status/${status}`, { params });
  }

  getByClient(clientId: number, page = 0, size = 10): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<any>(`${this.apiUrl}/client/${clientId}`, { params });
  }

  getByDateRange(from: string, to: string, page = 0, size = 10): Observable<any> {
    let params = new HttpParams()
      .set('from', from)
      .set('to', to)
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<any>(`${this.apiUrl}/date-range`, { params });
  }

  create(productReturn: ProductReturn): Observable<ProductReturn> {
    return this.http.post<ProductReturn>(`${this.apiUrl}/create`, productReturn);
  }

  updateStatus(id: number, status: string): Observable<ProductReturn> {
    return this.http.put<ProductReturn>(`${this.apiUrl}/${id}/status`, { status });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
