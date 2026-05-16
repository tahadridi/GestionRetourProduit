import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Purchase {
  id: number;
  userId: number;
  userName: string;
  productId: number;
  productName: string;
  productCode: string;
  purchaseDate: string;
  serialNumber?: string;
  pricePaid: number;
  status: string;
}

@Injectable({ providedIn: 'root' })
export class PurchaseService {
  private apiUrl = '/api/purchases';

  constructor(private http: HttpClient) {}

  createPurchase(userId: number, productId: number, price: number, serialNumber?: string): Observable<Purchase> {
    return this.http.post<Purchase>(this.apiUrl, { userId, productId, price, serialNumber });
  }

  getUserPurchases(userId: number): Observable<Purchase[]> {
    return this.http.get<Purchase[]>(`${this.apiUrl}/user/${userId}`);
  }

  getAllPurchases(): Observable<Purchase[]> {
    return this.http.get<Purchase[]>(`${this.apiUrl}/all`);
  }

  getRevenue(): Observable<{ totalRevenue: number; totalPurchases: number }> {
    return this.http.get<{ totalRevenue: number; totalPurchases: number }>(`${this.apiUrl}/revenue`);
  }

  checkPurchase(userId: number, productId: number): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/check/${userId}/${productId}`);
  }

  getPurchase(id: number): Observable<Purchase> {
    return this.http.get<Purchase>(`${this.apiUrl}/${id}`);
  }
}
