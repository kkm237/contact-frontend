import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import {AuditLog, Page} from '../../core/models/model';
import {DashboardService} from '../../core/services/dashboard.service';

@Component({
  selector: 'app-audit',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './audit.component.html',
  styleUrl: './audit.component.css'
})
export class AuditComponent implements OnInit {
  page = signal<Page<AuditLog> | null>(null);
  loading = signal(true);
  currentPage = signal(0);
  viewMode = signal<'all' | 'me'>('all');
  statusFilter = signal('');

  constructor(
    private dashboardService: DashboardService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadLogs();
  }

  isAdmin(): boolean { return this.authService.isAdmin(); }

  setMode(mode: 'all' | 'me'): void {
    this.viewMode.set(mode);
    this.currentPage.set(0);
    this.loadLogs();
  }

  filterStatus(status: string): void {
    this.statusFilter.set(status);
  }

  filteredLogs(): AuditLog[] {
    const logs = this.page()?.content || [];
    const filter = this.statusFilter();
    if (!filter) return logs;
    return logs.filter(l => l.status === filter);
  }

  loadLogs(): void {
    this.loading.set(true);
    const obs = (this.viewMode() === 'all' && this.isAdmin())
      ? this.dashboardService.getAllAuditLogs(this.currentPage())
      : this.dashboardService.getMyAuditLogs(this.currentPage());

    obs.subscribe({
      next: (data) => { this.page.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  goToPage(p: number): void {
    this.currentPage.set(p);
    this.loadLogs();
  }

  formatAction(action: string): string {
    const map: Record<string, string> = {
      'LOGIN': 'Connexion', 'LOGOUT': 'Déconnexion', 'LOGIN_FAILED': 'Connexion échouée',
      'REGISTER': 'Inscription', 'CREATE_CONTACT': 'Contact créé', 'UPDATE_CONTACT': 'Contact modifié',
      'DELETE_CONTACT': 'Contact supprimé', 'UPDATE_USER': 'Utilisateur modifié',
      'DELETE_USER': 'Utilisateur supprimé', 'CHANGE_PASSWORD': 'MdP changé',
      'CHANGE_PASSWORD_FAILED': 'MdP échoué'
    };
    return map[action] || action;
  }

  getActionIcon(action: string): string {
    const icons: Record<string, string> = {
      'LOGIN': '🔑', 'LOGOUT': '🚪', 'LOGIN_FAILED': '🚫', 'REGISTER': '✨',
      'CREATE_CONTACT': '➕', 'UPDATE_CONTACT': '✏️', 'DELETE_CONTACT': '🗑️',
      'UPDATE_USER': '👤', 'DELETE_USER': '❌', 'CHANGE_PASSWORD': '🔒',
      'CHANGE_PASSWORD_FAILED': '🔴'
    };
    return icons[action] || '📋';
  }
}
