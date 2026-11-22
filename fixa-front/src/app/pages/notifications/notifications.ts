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

    @if (notifications.length === 0) {
      <p>Aucune notification.</p>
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
        <h2>Cette semaine</h2>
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

  ngOnInit(): void {
    this.api.notifications().subscribe({
      next: (notifications) => {
        this.notifications = notifications;
        this.groupNotifications(notifications);
      },
      error: () => (this.notifications = []),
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
