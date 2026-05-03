import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PurchaseItemRequest {
  productCode: string;
  quantity: number;
}

export interface SaleOrderRequest {
  orderId: string;
  clientId: number;
  orderDate?: string;
  items: PurchaseItemRequest[];
}

@Injectable({ providedIn: 'root' })
export class SaleOrderService {
  private base = '/api/orders';

  constructor(private http: HttpClient) {}

  create(payload: SaleOrderRequest): Observable<any> {
    return this.http.post<any>(this.base, payload);
  }
}
