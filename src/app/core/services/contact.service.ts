import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {Contact, CreateContactRequest, Page} from '../models/model';

@Injectable({ providedIn: 'root' })
export class ContactService {
  private url = `${environment.apiUrl}/contacts`;

  constructor(private http: HttpClient) {}

  getContacts(page = 0, size = 10, sort = 'lastName,asc'): Observable<Page<Contact>> {
    const params = new HttpParams()
      .set('page', page).set('size', size).set('sort', sort);
    return this.http.get<Page<Contact>>(this.url, { params });
  }

  searchContacts(query: string, page = 0, size = 10): Observable<Page<Contact>> {
    const params = new HttpParams()
      .set('q', query).set('page', page).set('size', size);
    return this.http.get<Page<Contact>>(this.url, { params });
  }

  getContact(id: number): Observable<Contact> {
    return this.http.get<Contact>(`${this.url}/${id}`);
  }

  createContact(contact: CreateContactRequest): Observable<Contact> {
    return this.http.post<Contact>(this.url, contact);
  }

  updateContact(id: number, contact: Partial<CreateContactRequest>): Observable<Contact> {
    return this.http.put<Contact>(`${this.url}/${id}`, contact);
  }

  deleteContact(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
