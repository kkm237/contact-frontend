import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {AuditLog, Page} from '../models/model';


@Injectable({ providedIn: 'root' })
export class DashboardService {
  constructor(private http: HttpClient) {}

  getDashboard(): Observable<any> {
    return this.http.get(`${environment.apiUrl}/dashboard`);
  }

  getMyDashboard(): Observable<any> {
    return this.http.get(`${environment.apiUrl}/dashboard/me`);
  }

  getAllAuditLogs(page = 0, size = 20): Observable<Page<AuditLog>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<Page<AuditLog>>(`${environment.apiUrl}/audit-logs`, { params });
  }

  getMyAuditLogs(page = 0, size = 20): Observable<Page<AuditLog>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<Page<AuditLog>>(`${environment.apiUrl}/audit-logs/me`, { params });
  }

  getUserAuditLogs(userId: number, page = 0, size = 20): Observable<Page<AuditLog>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<Page<AuditLog>>(`${environment.apiUrl}/audit-logs/user/${userId}`, { params });
  }
}
