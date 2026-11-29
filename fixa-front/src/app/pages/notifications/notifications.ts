import { DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ClientApi, NotificationItem } from '../../core/client-api';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [DatePipe, RouterLink],
  template: `
    <h1>Notifications</h1>

    @if (loading) {
      <div class="card skeleton" aria-hidden="true"></div>
    } @else if (error) {
      <div class="card error-state" role="alert">
        <p class="error">{{ error }}</p>
        <button type="button" (click)="load()">Réessayer</button>
      </div>
    } @else if (notifications.length === 0) {
      <div class="card empty-state"><p>Aucune notification pour le moment.</p></div>
    } @else {
      <section>
        <h2>Aujourd'hui</h2>
        @for (notification of today; track notification.rdvId) {
          <a class="card notification-card card-link" routerLink="/mes-demandes">
            <span class="notification-icon">{{ icon(notification.statut) }}</span>
            <strong>{{ notification.message }}</strong>
            <time>{{ notification.date | date: 'dd/MM/yyyy HH:mm' }}</time>
          </a>
        }
      </section>

      <section>
        <h2>Autres</h2>
        @for (notification of thisWeek; track notification.rdvId) {
          <a class="card notification-card card-link" routerLink="/mes-demandes">
            <span class="notification-icon">{{ icon(notification.statut) }}</span>
            <strong>{{ notification.message }}</strong>
            <time>{{ notification.date | date: 'dd/MM/yyyy HH:mm' }}</time>
          </a>
        }
      </section>
    }
  `,
})
export class Notifications implements OnInit {
  private readonly api = inject(ClientApi);
  notifications: NotificationItem[] = [];
  today: NotificationItem[] = [];
  thisWeek: NotificationItem[] = [];
  loading = false;
  error = '';

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.api.notifications().subscribe({
      next: (notifications) => {
        this.notifications = notifications;
        this.groupNotifications(notifications);
      },
      error: () => {
        this.error = 'Impossible de charger vos notifications.';
        this.notifications = [];
      },
      complete: () => (this.loading = false),
    });
  }

  icon(statut: string): string {
    switch (statut) {
      case 'ACCEPTEE':
        return '✅';
      case 'REFUSEE':
        return '❌';
      case 'ANNULEE':
        return '🚫';
      case 'TERMINEE':
        return '⭐';
      default:
        return '🔔';
    }
  }

  private groupNotifications(notifications: NotificationItem[]): void {
    const now = new Date();
    this.today = [];
    this.thisWeek = [];

    for (const notification of notifications) {
      const date = new Date(notification.date);
      if (!Number.isNaN(date.getTime()) && this.isSameDay(date, now)) {
        this.today.push(notification);
      } else {
        this.thisWeek.push(notification);
      }
    }
  }

  private isSameDay(left: Date, right: Date): boolean {
    return (
      left.getFullYear() === right.getFullYear() &&
      left.getMonth() === right.getMonth() &&
      left.getDate() === right.getDate()
    );
  }
}
