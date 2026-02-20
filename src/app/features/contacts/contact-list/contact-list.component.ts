import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { ContactService } from '../../../core/services/contact.service';
import {Contact, Page} from '../../../core/models/model';

@Component({
  selector: 'app-contact-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './contact-list.component.html',
  styleUrl: './contact-list.component.css',

})
export class ContactListComponent implements OnInit {
  page = signal<Page<Contact> | null>(null);
  loading = signal(true);
  saving = signal(false);
  showModal = signal(false);
  editContact = signal<Contact | null>(null);
  deleteTarget = signal<Contact | null>(null);
  searchQuery = signal('');
  viewMode = signal<'cards' | 'list'>('cards');
  currentPage = signal(0);
  formError = signal('');
  Math = Math;

  contactForm: FormGroup;
  private searchSubject = new Subject<string>();

  private avatarColors = [
    ['#dbeafe','#1d4ed8'], ['#ffedd5','#c2410c'], ['#d1fae5','#065f46'],
    ['#ede9fe','#6d28d9'], ['#fce7f3','#be185d'], ['#f0fdf4','#15803d']
  ];

  constructor(
    private fb: FormBuilder,
    private contactService: ContactService
  ) {
    this.contactForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', Validators.email],
      phone: ['', Validators.pattern(/^[+]?[0-9\s\-(). ]{6,20}$/)],
      address: [''],
      company: [''],
      category: [''],
      notes: ['', Validators.maxLength(500)]
    });
  }

  get cf() { return this.contactForm.controls; }

  ngOnInit(): void {
    this.loadContacts();
    this.searchSubject.pipe(
      debounceTime(350),
      distinctUntilChanged()
    ).subscribe(q => {
      this.searchQuery.set(q);
      this.currentPage.set(0);
      this.loadContacts();
    });
  }

  loadContacts(): void {
    this.loading.set(true);
    const q = this.searchQuery();
    const obs = q
      ? this.contactService.searchContacts(q, this.currentPage())
      : this.contactService.getContacts(this.currentPage());

    obs.subscribe({
      next: (data) => { this.page.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  onSearch(event: Event): void {
    this.searchSubject.next((event.target as HTMLInputElement).value);
  }

  onCategoryFilter(event: Event): void {
    // Client-side filter or could call API with category param
  }

  goToPage(p: number): void {
    this.currentPage.set(p);
    this.loadContacts();
  }

  getPageNumbers(): number[] {
    const total = this.page()?.totalPages || 0;
    const current = this.currentPage();
    const pages: number[] = [];
    for (let i = Math.max(0, current - 2); i <= Math.min(total - 1, current + 2); i++) {
      pages.push(i);
    }
    return pages;
  }

  getInitials(c: Contact): string {
    return ((c.firstName[0] || '') + (c.lastName[0] || '')).toUpperCase();
  }

  getAvatarBg(c: Contact): string {
    const idx = (c.firstName.charCodeAt(0) + c.lastName.charCodeAt(0)) % this.avatarColors.length;
    return this.avatarColors[idx][0];
  }

  getAvatarColor(c: Contact): string {
    const idx = (c.firstName.charCodeAt(0) + c.lastName.charCodeAt(0)) % this.avatarColors.length;
    return this.avatarColors[idx][1];
  }

  openModal(contact?: Contact): void {
    this.editContact.set(contact || null);
    this.formError.set('');
    if (contact) {
      this.contactForm.patchValue(contact);
    } else {
      this.contactForm.reset();
    }
    this.showModal.set(true);
  }

  closeModal(event?: Event): void {
    if (event && event.target !== event.currentTarget) return;
    this.showModal.set(false);
    this.editContact.set(null);
    this.contactForm.reset();
  }

  confirmDelete(contact: Contact): void {
    this.deleteTarget.set(contact);
  }

  onSubmit(): void {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.formError.set('');
    const data = this.contactForm.value;
    const edit = this.editContact();

    const obs = edit
      ? this.contactService.updateContact(edit.id, data)
      : this.contactService.createContact(data);

    obs.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeModal();
        this.loadContacts();
      },
      error: (err) => {
        this.formError.set(err.error?.message || 'Erreur lors de l\'enregistrement');
        this.saving.set(false);
      }
    });
  }

  onDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    this.saving.set(true);
    this.contactService.deleteContact(t.id).subscribe({
      next: () => {
        this.saving.set(false);
        this.deleteTarget.set(null);
        this.loadContacts();
      },
      error: () => this.saving.set(false)
    });
  }
}
