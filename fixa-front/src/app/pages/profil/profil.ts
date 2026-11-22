import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/auth.service';
import { ClientApi, Profile } from '../../core/client-api';
import { getErrorMessage } from '../../core/http-error';

@Component({
  selector: 'app-profil',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="card">
      <h1>Mon profil</h1>
      <form (ngSubmit)="saveProfile()">
        <label for="nom">Nom</label>
        <input id="nom" name="nom" [(ngModel)]="profile.nom" required />
        <label for="telephone">Téléphone</label>
        <input id="telephone" name="telephone" type="tel" [(ngModel)]="profile.telephone" />
        <label for="email">Email</label>
        <input id="email" name="email" type="email" [(ngModel)]="profile.email" disabled />
        <button type="submit" [disabled]="saving">Enregistrer le profil</button>
      </form>
      @if (message) {
        <p [class.error]="error" [class.success]="!error">{{ message }}</p>
      }
    </section>
    <section class="card">
      <h2>Préférences</h2>
      <label for="langue">Langue</label>
      <select id="langue" name="langue" [(ngModel)]="langue" (ngModelChange)="savePreferences()">
        <option value="fr">Français</option>
        <option value="ar">العربية</option>
      </select>
      <label for="theme">Thème</label>
      <select id="theme" name="theme" [(ngModel)]="theme" (ngModelChange)="savePreferences()">
        <option value="clair">Clair</option>
        <option value="sombre">Sombre</option>
      </select>
      <label>
        <input
          class="checkbox"
          type="checkbox"
          name="rappel"
          [(ngModel)]="rappel"
          (ngModelChange)="savePreferences()"
        />
        Rappel de RDV
      </label>
    </section>
  `,
})
export class Profil implements OnInit {
  private readonly api = inject(ClientApi);
  private readonly auth = inject(AuthService);
  profile: Profile = { nom: '', telephone: '', email: '' };
  langue = localStorage.getItem('langue') === 'ar' ? 'ar' : 'fr';
  theme = localStorage.getItem('theme') === 'sombre' ? 'sombre' : 'clair';
  rappel = localStorage.getItem('rappel') === 'true';
  message = '';
  error = false;
  saving = false;

  ngOnInit(): void {
    this.applyTheme();
    this.api.profil().subscribe({
      next: (profile) => (this.profile = profile),
      error: (error: unknown) => {
        this.error = true;
        this.message = getErrorMessage(error, 'Impossible de charger votre profil.');
      },
    });
  }

  saveProfile(): void {
    this.saving = true;
    this.message = '';
    this.api.updateProfil({ nom: this.profile.nom, telephone: this.profile.telephone }).subscribe({
      next: () => {
        const user = this.auth.user();
        if (user) {
          this.auth.setUser({ ...user, nom: this.profile.nom });
        }
        this.error = false;
        this.message = 'Votre profil a été mis à jour.';
      },
      error: (error: unknown) => {
        this.error = true;
        this.message = getErrorMessage(error, 'Impossible de mettre à jour votre profil.');
        this.saving = false;
      },
      complete: () => (this.saving = false),
    });
  }

  savePreferences(): void {
    localStorage.setItem('langue', this.langue);
    localStorage.setItem('theme', this.theme);
    localStorage.setItem('rappel', String(this.rappel));
    this.applyTheme();
  }

  private applyTheme(): void {
    document.documentElement.dataset['theme'] = this.theme;
  }
}
