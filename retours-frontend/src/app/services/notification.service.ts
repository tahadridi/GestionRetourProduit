import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { Notification } from '../models';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private apiUrl = 'http://localhost:8080/api/notifications';
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  public notifications$ = this.notificationsSubject.asObservable();

  private unreadCountSubject = new BehaviorSubject<number>(0);
  public unreadCount$ = this.unreadCountSubject.asObservable();

  constructor(private http: HttpClient) {}

  getAll(userId: number, page = 0, size = 10): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<any>(`${this.apiUrl}/user/${userId}`, { params });
  }

  getUnread(userId: number, page = 0, size = 10): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<any>(`${this.apiUrl}/user/${userId}/unread`, { params });
  }

  getUnreadCount(userId: number): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/user/${userId}/unread-count`);
  }

  getById(id: number): Observable<Notification> {
    return this.http.get<Notification>(`${this.apiUrl}/${id}`);
  }

  markAsRead(id: number): Observable<Notification> {
    return this.http.put<Notification>(`${this.apiUrl}/${id}/read`, {});
  }

  create(notification: Notification): Observable<Notification> {
    return this.http.post<Notification>(`${this.apiUrl}/create`, notification);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  loadUnreadCount(userId: number): void {
    this.getUnreadCount(userId).subscribe({
      next: (count) => {
        this.unreadCountSubject.next(count);
      },
      error: (err) => {
        // Silently fail - notification endpoint might not be accessible for this user role
        this.unreadCountSubject.next(0);
      }
    });
  }

  updateNotificationsCache(userId: number): void {
    this.getUnread(userId, 0, 100).subscribe({
      next: (response) => {
        this.notificationsSubject.next(response.content || response);
        this.loadUnreadCount(userId);
      },
      error: (err) => {
        console.error('Failed to update notifications:', err);
      }
    });
  }
}
