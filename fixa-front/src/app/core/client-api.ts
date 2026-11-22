import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API } from './api';

export interface ServiceItem {
  id: number;
  titre: string;
  categorie: string;
  zone: string;
  tarif: number;
  description?: string;
}

export interface Review {
  id: number;
  note: number;
  clientNom: string;
  commentaire: string;
}

export interface Appointment {
  id: number;
  service: ServiceItem;
  date: string;
  statut: 'EN_ATTENTE' | 'ACCEPTEE' | 'REFUSEE' | 'ANNULEE' | 'TERMINEE' | string;
}

export interface Profile {
  nom: string;
  telephone: string;
  email: string;
}

export interface ChatResponse {
  reponse: string;
  services: ServiceItem[];
}

export interface NotificationItem {
  rdvId: number;
  message: string;
  statut: 'ACCEPTEE' | 'REFUSEE' | 'ANNULEE' | 'TERMINEE' | string;
  date: string;
}

@Injectable({ providedIn: 'root' })
export class ClientApi {
  private readonly http = inject(HttpClient);

  services(q?: string, categorie?: string, zone?: string) {
    let params = new HttpParams();
    if (q) params = params.set('q', q);
    if (categorie) params = params.set('categorie', categorie);
    if (zone) params = params.set('zone', zone);
    return this.http.get<ServiceItem[]>(`${API}/services`, { params });
  }

  getService(id: number) {
    return this.http.get<ServiceItem>(`${API}/services/${id}`);
  }

  getAvis(id: number) {
    return this.http.get<Review[]>(`${API}/services/${id}/avis`);
  }

  reserver(serviceId: number, date: string) {
    return this.http.post<Appointment>(`${API}/rendezvous`, { serviceId, date });
  }

  mesDemandes() {
    return this.http.get<Appointment[]>(`${API}/rendezvous/me`);
  }

  annuler(id: number) {
    return this.http.put<Appointment>(`${API}/rendezvous/${id}/annuler`, {});
  }

  noter(rendezVousId: number, note: number, commentaire: string) {
    return this.http.post<Review>(`${API}/avis`, { rendezVousId, note, commentaire });
  }

  chat(message: string) {
    return this.http.post<ChatResponse>(`${API}/chatbot/message`, { message });
  }

  profil() {
    return this.http.get<Profile>(`${API}/profil/me`);
  }

  updateProfil(profile: Pick<Profile, 'nom' | 'telephone'>) {
    return this.http.put<void>(`${API}/profil/me`, profile);
  }

  notifications() {
    return this.http.get<NotificationItem[]>(`${API}/notifications`);
  }
}
