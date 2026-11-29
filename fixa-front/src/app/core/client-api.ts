import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { API } from './api';

export interface ProviderItem {
  id: number;
  nom: string;
  domaine?: string;
  zone?: string;
}

export interface ServiceItem {
  id: number;
  titre: string;
  categorie: string;
  zone: string;
  tarif: number;
  description?: string;
  noteMoyenne?: number | null;
  nombreAvis?: number;
  disponible?: boolean;
  fournisseur?: ProviderItem;
}

export interface PageDto<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface CategorieItem {
  slug: string;
  nom: string;
  icone?: string;
}

export interface SearchParams {
  q?: string;
  categorie?: string;
  zone?: string;
  disponible?: boolean;
  noteMin?: number;
  sort?: string;
  page?: number;
  size?: number;
}

export interface ProviderPublic {
  id: number;
  nom: string;
  domaine?: string;
  zone?: string;
  noteMoyenne?: number | null;
  nombreAvis?: number;
  services: ServiceItem[];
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
  adresse?: string;
  message?: string;
  noteDonnee?: boolean;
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

export interface SignalementData {
  motif: string;
  description: string;
  cibleType: string;
  cibleId: number;
}

export interface SignalementItem extends SignalementData {
  id: number;
  date: string;
  statut: string;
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
  private readonly notificationsVersion = signal(0);
  readonly notificationChanges = this.notificationsVersion.asReadonly();

  services(params: SearchParams = {}) {
    let query = new HttpParams();
    if (params.q) query = query.set('q', params.q);
    if (params.categorie) query = query.set('categorie', params.categorie);
    if (params.zone) query = query.set('zone', params.zone);
    if (params.disponible !== undefined) query = query.set('disponible', String(params.disponible));
    if (params.noteMin) query = query.set('noteMin', String(params.noteMin));
    if (params.sort) query = query.set('sort', params.sort);
    if (params.page !== undefined) query = query.set('page', String(params.page));
    if (params.size !== undefined) query = query.set('size', String(params.size));
    return this.http.get<PageDto<ServiceItem>>(`${API}/services`, { params: query });
  }

  categories() {
    return this.http.get<string[]>(`${API}/services/categories`);
  }

  locations() {
    return this.http.get<string[]>(`${API}/locations`);
  }

  categoriesDetailed() {
    return this.http.get<CategorieItem[]>(`${API}/categories`);
  }

  fournisseur(id: number) {
    return this.http.get<ProviderPublic>(`${API}/fournisseurs/${id}`);
  }

  getService(id: number) {
    return this.http.get<ServiceItem>(`${API}/services/${id}`);
  }

  getAvis(id: number) {
    return this.http.get<Review[]>(`${API}/services/${id}/avis`);
  }

  reserver(serviceId: number, date: string, adresse: string, message: string) {
    return this.http.post<Appointment>(`${API}/rendezvous`, { serviceId, date, adresse, message });
  }

  mesDemandes() {
    return this.http.get<Appointment[]>(`${API}/rendezvous/me`);
  }

  demande(id: number) {
    return this.http.get<Appointment>(`${API}/rendezvous/${id}`);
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

  chatSuggestions() {
    return this.http.get<string[]>(`${API}/chatbot/suggestions`);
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

  notifyNotificationsChanged(): void {
    this.notificationsVersion.update((value) => value + 1);
  }

  signaler(data: SignalementData) {
    return this.http.post<SignalementItem>(`${API}/signalements`, data);
  }

  mesSignalements() {
    return this.http.get<SignalementItem[]>(`${API}/signalements/me`);
  }
}
