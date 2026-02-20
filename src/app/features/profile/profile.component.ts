import {Component, inject, OnInit, signal} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import {AuditLog, Page} from '../../core/models/model';
import {DashboardService} from '../../core/services/dashboard.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
  private readonly authService =inject( AuthService);
  user = signal(this.authService.currentUser());
  myStats = signal<any>(null);
  myLogs = signal<Page<AuditLog> | null>(null);
  profileSuccess = signal(false);
  profileError = signal('');
  pwSuccess = signal(false);
  pwError = signal('');
  savingProfile = signal(false);
  savingPw = signal(false);

  profileForm: FormGroup;
  passwordForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private dashboardService: DashboardService
  ) {
    const u = this.user();
    this.profileForm = this.fb.group({
      firstName: [u?.firstName || ''],
      lastName: [u?.lastName || ''],
      email: [u?.email || '', Validators.email]
    });

    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/)]]
    });
  }

  get pf() { return this.profileForm.controls; }
  get pwf() { return this.passwordForm.controls; }

  ngOnInit(): void {
    this.dashboardService.getMyDashboard().subscribe(s => this.myStats.set(s));
    this.dashboardService.getMyAuditLogs(0, 5).subscribe(l => this.myLogs.set(l));
  }

  isAdmin(): boolean { return this.authService.isAdmin(); }

  getInitials(): string {
    const u = this.user();
    if (!u) return '?';
    if (u.firstName && u.lastName) return (u.firstName[0] + u.lastName[0]).toUpperCase();
    return u.username.substring(0, 2).toUpperCase();
  }

  saveProfile(): void {
    if (this.profileForm.invalid) return;
    const uid = this.user()?.id;
    if (!uid) return;
    this.savingProfile.set(true);
    this.profileError.set('');
    this.userService.updateUser(uid, this.profileForm.value).subscribe({
      next: (u) => {
        this.user.set(u);
        this.authService.refreshCurrentUser().subscribe();
        this.profileSuccess.set(true);
        this.savingProfile.set(false);
        setTimeout(() => this.profileSuccess.set(false), 3000);
      },
      error: (err) => {
        this.profileError.set(err.error?.message || 'Erreur de mise à jour');
        this.savingProfile.set(false);
      }
    });
  }

  changePassword(): void {
    if (this.passwordForm.invalid) return;
    const uid = this.user()?.id;
    if (!uid) return;
    this.savingPw.set(true);
    this.pwError.set('');
    this.userService.changePassword(uid, this.passwordForm.value).subscribe({
      next: () => {
        this.pwSuccess.set(true);
        this.savingPw.set(false);
        this.passwordForm.reset();
        setTimeout(() => this.pwSuccess.set(false), 3000);
      },
      error: (err) => {
        this.pwError.set(err.error?.message || 'Erreur changement mot de passe');
        this.savingPw.set(false);
      }
    });
  }

  formatAction(action: string): string {
    const map: Record<string, string> = {
      'LOGIN': 'Connexion', 'LOGOUT': 'Déconnexion', 'CREATE_CONTACT': 'Contact créé',
      'UPDATE_CONTACT': 'Contact modifié', 'DELETE_CONTACT': 'Contact supprimé',
      'CHANGE_PASSWORD': 'MdP changé', 'REGISTER': 'Inscription'
    };
    return map[action] || action;
  }

  getActionIcon(action: string): string {
    const icons: Record<string, string> = {
      'LOGIN': '🔑', 'LOGOUT': '🚪', 'CREATE_CONTACT': '➕',
      'UPDATE_CONTACT': '✏️', 'DELETE_CONTACT': '🗑️', 'CHANGE_PASSWORD': '🔒'
    };
    return icons[action] || '📋';
  }
}
