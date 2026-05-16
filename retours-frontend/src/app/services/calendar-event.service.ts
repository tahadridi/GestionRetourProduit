import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CalendarEventDTO {
  id: number;
  title: string;
  description: string;
  date: string;
  time: string;
}

@Injectable({ providedIn: 'root' })
export class CalendarEventService {
  private base = '/api/calendar-events';

  constructor(private http: HttpClient) {}

  getUserEvents(userId: number): Observable<CalendarEventDTO[]> {
    return this.http.get<CalendarEventDTO[]>(`${this.base}/user/${userId}`);
  }

  create(userId: number, title: string, description: string, date: string, time: string): Observable<CalendarEventDTO> {
    return this.http.post<CalendarEventDTO>(this.base, { userId, title, description, date, time });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
