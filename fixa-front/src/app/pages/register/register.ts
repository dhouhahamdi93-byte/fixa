import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, RegisterData } from '../../core/auth.service';
import { getErrorMessage } from '../../core/http-error';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <section class="card">
      <h1>Inscription</h1>
      <form #registerForm="ngForm" (ngSubmit)="submit()">
        <label for="nom">Nom</label>
        <input id="nom" name="nom" [(ngModel)]="data.nom" required />
        <label for="email">Email</label>
        <input id="email" name="email" type="email" [(ngModel)]="data.email" required />
        <label for="telephone">Téléphone</label>
        <input id="telephone" name="telephone" type="tel" [(ngModel)]="data.telephone" required />
        <label for="adresse">Adresse</label>
        <input id="adresse" name="adresse" [(ngModel)]="data.adresse" required />
        <label for="password">Mot de passe</label>
        <input
          id="password"
          name="password"
          type="password"
          [(ngModel)]="data.password"
          required
        />
        @if (error) {
          <p class="error">{{ error }}</p>
        }
        <button type="submit" [disabled]="registerForm.invalid || loading">Créer mon compte</button>
      </form>
      <p>Déjà inscrit ? <a routerLink="/login">Se connecter</a></p>
    </section>
  `,
})
export class Register {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  data: RegisterData = { nom: '', email: '', telephone: '', adresse: '', password: '' };
  error = '';
  loading = false;

  submit(): void {
    this.error = '';
    this.loading = true;
    this.auth.register(this.data).subscribe({
      next: () => void this.router.navigate(['/services']),
      error: (error: unknown) => {
        this.error = getErrorMessage(error, 'Inscription impossible. Réessayez.');
        this.loading = false;
      },
      complete: () => (this.loading = false),
    });
  }
}
