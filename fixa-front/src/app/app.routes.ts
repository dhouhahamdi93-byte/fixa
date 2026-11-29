import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { Chatbot } from './pages/chatbot/chatbot';
import { Login } from './pages/login/login';
import { MesDemandes } from './pages/mes-demandes/mes-demandes';
import { Profil } from './pages/profil/profil';
import { Register } from './pages/register/register';
import { ServiceDetail } from './pages/service-detail/service-detail';
import { Services } from './pages/services/services';
import { Splash } from './pages/splash/splash';
import { Notifications } from './pages/notifications/notifications';
import { Fournisseur } from './pages/fournisseur/fournisseur';

export const routes: Routes = [
  { path: '', component: Splash, pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'services', component: Services },
  { path: 'services/:id', component: ServiceDetail },
  { path: 'fournisseurs/:id', component: Fournisseur },
  { path: 'mes-demandes', component: MesDemandes, canActivate: [authGuard] },
  { path: 'notifications', component: Notifications, canActivate: [authGuard] },
  { path: 'chatbot', component: Chatbot, canActivate: [authGuard] },
  { path: 'profil', component: Profil, canActivate: [authGuard] },
  { path: '**', redirectTo: 'services' },
];
