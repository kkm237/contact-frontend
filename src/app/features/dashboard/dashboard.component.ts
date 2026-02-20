import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {AuditLog} from '../../core/models/model';
import {DashboardService} from '../../core/services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  stats = signal<any>(null);
  loading = signal(true);
  recentLogs = signal<AuditLog[]>([]);

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.dashboardService.getDashboard().subscribe({
      next: (data) => {
        this.stats.set(data);
        this.recentLogs.set(data.recentLogs || []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  actionEntries(): { key: string; value: number }[] {
    const map = this.stats()?.actionCounts || {};
    return Object.entries(map).map(([key, value]) => ({ key, value: value as number }))
      .sort((a, b) => b.value - a.value);
  }

  userEntries(): { key: string; value: number }[] {
    const map = this.stats()?.topUsers || {};
    return Object.entries(map).map(([key, value]) => ({ key, value: value as number }))
      .sort((a, b) => b.value - a.value);
  }

  getPercent(val: number): number {
    const max = Math.max(...this.actionEntries().map(e => e.value), 1);
    return Math.round((val / max) * 100);
  }

  getUserPercent(val: number): number {
    const max = Math.max(...this.userEntries().map(e => e.value), 1);
    return Math.round((val / max) * 100);
  }

  getSuccessRate(): number {
    const s = this.stats();
    if (!s) return 0;
    const total = (s.successCount || 0) + (s.failureCount || 0);
    if (!total) return 100;
    return Math.round((s.successCount / total) * 100);
  }

  getLoginFails(): number {
    const counts = this.stats()?.actionCounts || {};
    return (counts['LOGIN_FAILED'] || 0) + (counts['CHANGE_PASSWORD_FAILED'] || 0);
  }

  formatAction(action: string): string {
    const map: Record<string, string> = {
      'LOGIN': 'Connexion', 'LOGOUT': 'Déconnexion', 'LOGIN_FAILED': 'Connexion échouée',
      'REGISTER': 'Inscription', 'CREATE_CONTACT': 'Contact créé', 'UPDATE_CONTACT': 'Contact modifié',
      'DELETE_CONTACT': 'Contact supprimé', 'UPDATE_USER': 'Utilisateur modifié',
      'DELETE_USER': 'Utilisateur supprimé', 'CHANGE_PASSWORD': 'Mot de passe changé',
      'CHANGE_PASSWORD_FAILED': 'Changement MdP échoué'
    };
    return map[action] || action;
  }

  getActionIcon(action: string): string {
    const icons: Record<string, string> = {
      'LOGIN': '🔑', 'LOGOUT': '🚪', 'LOGIN_FAILED': '🚫', 'REGISTER': '✨',
      'CREATE_CONTACT': '➕', 'UPDATE_CONTACT': '✏️', 'DELETE_CONTACT': '🗑️',
      'UPDATE_USER': '👤', 'DELETE_USER': '❌', 'CHANGE_PASSWORD': '🔒'
    };
    return icons[action] || '📋';
  }

  getActionBg(action: string): string {
    if (action.includes('FAIL') || action.includes('DELETE')) return '#fee2e2';
    if (action.includes('CREATE') || action.includes('REGISTER')) return '#d1fae5';
    if (action.includes('UPDATE') || action.includes('CHANGE')) return '#ffedd5';
    return '#dbeafe';
  }

  getActionColor(action: string): string {
    if (action.includes('FAIL') || action.includes('DELETE')) return 'var(--danger)';
    if (action.includes('CREATE') || action.includes('REGISTER')) return 'var(--success)';
    if (action.includes('UPDATE') || action.includes('CHANGE')) return 'var(--orange-500)';
    return 'var(--blue-500)';
  }
}
