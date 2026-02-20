import {Component, inject, signal} from '@angular/core';
import {Router, RouterLink, RouterLinkActive, RouterOutlet} from '@angular/router';
import {AuthService} from './core/services/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLinkActive, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  sidebarOpen = signal(false);
  protected readonly authService= inject( AuthService);
  private readonly router = inject( Router);


  toggleSidebar(): void {
    this.sidebarOpen.update(v => !v);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  logout(): void {
    this.authService.logout();
  }

  getUserInitials(): string {
    const user = this.authService.currentUser();
    if (!user) return '?';
    if (user.firstName && user.lastName) {
      return (user.firstName[0] + user.lastName[0]).toUpperCase();
    }
    return user.username.substring(0, 2).toUpperCase();
  }

  getPageTitle(): string {
    const url = this.router.url;
    if (url.includes('/contacts')) return 'Contacts';
    if (url.includes('/users')) return 'Utilisateurs';
    if (url.includes('/dashboard')) return 'Dashboard';
    if (url.includes('/audit')) return 'Audit & Logs';
    if (url.includes('/profile')) return 'Mon Profil';
    return 'ContactApp';
  }
}
