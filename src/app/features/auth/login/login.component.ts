import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  mode = signal<'login' | 'register'>('login');
  loading = signal(false);
  error = signal('');
  showPassword = signal(false);
  strength = signal(0);

  loginForm: FormGroup;
  registerForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });

    this.registerForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50),
        Validators.pattern(/^[a-zA-Z0-9_]+$/)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/)]],
      firstName: [''],
      lastName: ['']
    });
  }

  get lf() { return this.loginForm.controls; }
  get rf() { return this.registerForm.controls; }

  switchMode(m: 'login' | 'register'): void {
    this.mode.set(m);
    this.error.set('');
  }

  togglePassword(): void {
    this.showPassword.update(v => !v);
  }

  updateStrength(): void {
    const pw = this.rf['password'].value || '';
    let s = 0;
    if (pw.length >= 8) s += 25;
    if (/[A-Z]/.test(pw)) s += 25;
    if (/[0-9]/.test(pw)) s += 25;
    if (/[@$!%*?&]/.test(pw)) s += 25;
    this.strength.set(s);
  }

  strengthColor(): string {
    const s = this.strength();
    if (s <= 25) return '#ef4444';
    if (s <= 50) return '#f97316';
    if (s <= 75) return '#f59e0b';
    return '#10b981';
  }

  onLogin(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set('');

    this.authService.login(this.loginForm.value).subscribe({
      next: () => {
        const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/contacts';
        this.router.navigate([returnUrl]);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Identifiants invalides');
        this.loading.set(false);
      }
    });
  }

  onRegister(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set('');

    this.authService.register(this.registerForm.value).subscribe({
      next: () => this.router.navigate(['/contacts']),
      error: (err) => {
        this.error.set(err.error?.message || 'Erreur lors de l\'inscription');
        this.loading.set(false);
      }
    });
  }
}
