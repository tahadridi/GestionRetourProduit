import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ProductReview {
  id: number;
  userId: number;
  userName: string;
  productId: number;
  rating: number;
  comment: string;
  reviewDate: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  private apiUrl = 'http://localhost:8080/api/reviews';

  constructor(private http: HttpClient) {}

  addReview(userId: number, productId: number, rating: number, comment: string): Observable<ProductReview> {
    return this.http.post<ProductReview>(this.apiUrl, {
      userId,
      productId,
      rating,
      comment
    });
  }

  getProductReviews(productId: number): Observable<ProductReview[]> {
    return this.http.get<ProductReview[]>(`${this.apiUrl}/product/${productId}`);
  }

  getUserReviews(userId: number): Observable<ProductReview[]> {
    return this.http.get<ProductReview[]>(`${this.apiUrl}/user/${userId}`);
  }
}
