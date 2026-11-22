import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { getErrorMessage } from '../../core/http-error';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <section class="card">
      <h1>Connexion</h1>
      <form (ngSubmit)="submit()">
        <label for="email">Email</label>
        <input id="email" name="email" type="email" [(ngModel)]="email" required />
        <label for="password">Mot de passe</label>
        <input id="password" name="password" type="password" [(ngModel)]="password" required />
        @if (error) {
          <p class="error">{{ error }}</p>
        }
        <button type="submit" [disabled]="loading">Se connecter</button>
      </form>
      <p>Pas encore de compte ? <a routerLink="/register">Créer un compte</a></p>
    </section>
  `,
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  email = '';
  password = '';
  error = '';
  loading = false;

  submit(): void {
    this.error = '';
    this.loading = true;
    this.auth.login(this.email, this.password).subscribe({
      next: () => void this.router.navigate(['/services']),
      error: (error: unknown) => {
        this.error = getErrorMessage(error, 'Connexion impossible. Réessayez.');
        this.loading = false;
      },
      complete: () => (this.loading = false),
    });
  }
}
