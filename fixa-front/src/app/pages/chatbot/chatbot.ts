import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ClientApi, ServiceItem } from '../../core/client-api';
import { getErrorMessage } from '../../core/http-error';

interface ChatMessage {
  from: 'bot' | 'me';
  text: string;
  services?: ServiceItem[];
}

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <h1>Assistant Fixa</h1>
    <section class="card" aria-live="polite">
      @for (message of messages; track $index) {
        <div class="msg" [class.me]="message.from === 'me'">
          <p>{{ message.text }}</p>
          @for (service of message.services ?? []; track service.id) {
            <a [routerLink]="['/services', service.id]">{{ service.titre }}</a>
          }
        </div>
      }
    </section>
    @if (error) {
      <p class="error">{{ error }}</p>
    }
    <form class="inline-form" (ngSubmit)="send()">
      <input
        name="message"
        [(ngModel)]="message"
        placeholder="Comment puis-je vous aider ?"
        aria-label="Votre message"
        required
      />
      <button type="submit" [disabled]="loading || !message.trim()">Envoyer</button>
    </form>
  `,
})
export class Chatbot {
  private readonly api = inject(ClientApi);
  messages: ChatMessage[] = [
    { from: 'bot', text: 'Bonjour ! Décrivez le service dont vous avez besoin.' },
  ];
  message = '';
  error = '';
  loading = false;

  send(): void {
    const text = this.message.trim();
    if (!text || this.loading) {
      return;
    }
    this.messages.push({ from: 'me', text });
    this.message = '';
    this.error = '';
    this.loading = true;
    this.api.chat(text).subscribe({
      next: (response) => {
        this.messages.push({
          from: 'bot',
          text: response.reponse,
          services: response.services,
        });
      },
      error: (error: unknown) => {
        this.error = getErrorMessage(error, 'Le chatbot est momentanément indisponible.');
        this.loading = false;
      },
      complete: () => (this.loading = false),
    });
  }
}
