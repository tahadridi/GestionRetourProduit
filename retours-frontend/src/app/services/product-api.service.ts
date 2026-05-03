import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ProductDTO {
  id?: number;
  code: string;
  nom: string;
  description?: string;
  prix?: number;
  stockActuel?: number;
  imageUrl?: string;
  dateCreation?: string;
}

@Injectable({ providedIn: 'root' })
export class ProductApiService {
  private base = '/api/products';

  constructor(private http: HttpClient) {}

  getAll(): Observable<ProductDTO[]> {
    return this.http.get<ProductDTO[]>(this.base);
  }

  getById(id: number): Observable<ProductDTO> {
    return this.http.get<ProductDTO>(`${this.base}/${id}`);
  }

  getByCode(code: string): Observable<ProductDTO> {
    return this.http.get<ProductDTO>(`${this.base}/code/${encodeURIComponent(code)}`);
  }

  create(product: ProductDTO): Observable<ProductDTO> {
    return this.http.post<ProductDTO>(this.base, product);
  }

  update(id: number, product: ProductDTO): Observable<ProductDTO> {
    return this.http.put<ProductDTO>(`${this.base}/${id}`, product);
  }

  updateStock(id: number, quantity: number): Observable<ProductDTO> {
    return this.http.put<ProductDTO>(`${this.base}/${id}/stock?stock=${quantity}`, {});
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}