import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';

export interface NotificationDTO {
  id: number;
  utilisateurId: number;
  titre: string;
  message: string;
  type: string;
  retourId?: number;
  lu: boolean;
  dateCreation: string;
  dateLecture?: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private base = '/api/notifications';

  private _unreadCount = new BehaviorSubject<number>(0);
  public unreadCount$ = this._unreadCount.asObservable();

  constructor(private http: HttpClient) {}

  loadUnreadCount(userId: number): void {
    this.http.get<number>(`${this.base}/user/${userId}/unread-count`).subscribe({
      next: (count) => this._unreadCount.next(count),
      error: () => this._unreadCount.next(0)
    });
  }

  getUnreadCount(userId: number): Observable<number> {
    return this.http.get<number>(`${this.base}/user/${userId}/unread-count`);
  }

  getUserNotifications(userId: number): Observable<NotificationDTO[]> {
    return this.http.get<NotificationDTO[]>(`${this.base}/user/${userId}/all`);
  }

  markAsRead(id: number): Observable<NotificationDTO> {
    return this.http.put<NotificationDTO>(`${this.base}/${id}/read`, {});
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
