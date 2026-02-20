import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import {Page, User} from '../../../core/models/model';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.css',
})
export class UserListComponent implements OnInit {
  page = signal<Page<User> | null>(null);
  loading = signal(true);
  saving = signal(false);
  showModal = signal(false);
  editUser = signal<User | null>(null);
  deleteTarget = signal<User | null>(null);
  currentPage = signal(0);
  formError = signal('');
  currentUserId = signal<number | null>(null);

  userForm: FormGroup;
  private searchSubject = new Subject<string>();

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private authService: AuthService
  ) {
    this.userForm = this.fb.group({
      firstName: [''],
      lastName: [''],
      email: ['', Validators.email],
      username: [''],
      password: ['', Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/)],
      role: ['USER'],
      enabled: [true]
    });
  }

  get uf() { return this.userForm.controls; }

  ngOnInit(): void {
    this.currentUserId.set(this.authService.currentUser()?.id || null);
    this.loadUsers();
    this.searchSubject.pipe(debounceTime(350), distinctUntilChanged()).subscribe(q => {
      this.currentPage.set(0);
      if (q) {
        this.userService.searchUsers(q).subscribe(p => { this.page.set(p); this.loading.set(false); });
      } else {
        this.loadUsers();
      }
    });
  }

  loadUsers(): void {
    this.loading.set(true);
    this.userService.getUsers(this.currentPage()).subscribe({
      next: (data) => { this.page.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  onSearch(event: Event): void {
    this.searchSubject.next((event.target as HTMLInputElement).value);
  }

  goToPage(p: number): void { this.currentPage.set(p); this.loadUsers(); }

  getPageNumbers(): number[] {
    const total = this.page()?.totalPages || 0;
    const pages: number[] = [];
    for (let i = 0; i < total; i++) pages.push(i);
    return pages.slice(Math.max(0, this.currentPage() - 2), this.currentPage() + 3);
  }

  getInitials(u: User): string {
    if (u.firstName && u.lastName) return (u.firstName[0] + u.lastName[0]).toUpperCase();
    return u.username.substring(0, 2).toUpperCase();
  }

  openCreateModal(): void {
    this.editUser.set(null);
    this.formError.set('');
    this.userForm.reset({ role: 'USER', enabled: true });
    this.userForm.get('username')?.setValidators(Validators.required);
    this.userForm.get('password')?.setValidators([Validators.required,
      Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/)]);
    this.showModal.set(true);
  }

  openEditModal(user: User): void {
    this.editUser.set(user);
    this.formError.set('');
    this.userForm.patchValue(user);
    this.userForm.get('username')?.clearValidators();
    this.userForm.get('password')?.clearValidators();
    this.showModal.set(true);
  }

  closeModal(event?: Event): void {
    if (event && event.target !== event.currentTarget) return;
    this.showModal.set(false);
  }

  confirmDelete(user: User): void { this.deleteTarget.set(user); }

  onSubmit(): void {
    this.saving.set(true);
    this.formError.set('');
    const edit = this.editUser();

    if (edit) {
      const { firstName, lastName, email, role, enabled } = this.userForm.value;
      this.userService.updateUser(edit.id, { firstName, lastName, email, role, enabled }).subscribe({
        next: () => { this.saving.set(false); this.closeModal(); this.loadUsers(); },
        error: (err) => { this.formError.set(err.error?.message || 'Erreur'); this.saving.set(false); }
      });
    } else {
      // Create via register endpoint (admin creates user)
      const data = { ...this.userForm.value };
      this.authService['http'] ? null : null; // Use the auth service register
      import('../../../core/services/auth.service').then(() => {
        this.userService['http'].post('/api/auth/register', data).subscribe({
          next: () => { this.saving.set(false); this.closeModal(); this.loadUsers(); },
          error: (err: any) => { this.formError.set(err.error?.message || 'Erreur création'); this.saving.set(false); }
        });
      });
    }
  }

  onDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    this.saving.set(true);
    this.userService.deleteUser(t.id).subscribe({
      next: () => { this.saving.set(false); this.deleteTarget.set(null); this.loadUsers(); },
      error: () => this.saving.set(false)
    });
  }
}
