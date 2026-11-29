import { HttpErrorResponse } from '@angular/common/http';

export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof HttpErrorResponse) {
    const body: unknown = error.error;
    if (typeof body === 'object' && body !== null) {
      if ('message' in body && typeof body.message === 'string' && body.message.trim()) {
        return body.message;
      }
      if ('error' in body && typeof body.error === 'string' && body.error.trim()) {
        return body.error;
      }
      if ('errors' in body && typeof body.errors === 'object' && body.errors !== null) {
        const first = Object.values(body.errors as Record<string, unknown>).find(
          (value) => typeof value === 'string',
        );
        if (typeof first === 'string' && first.trim()) {
          return first;
        }
      }
    }

    switch (error.status) {
      case 401:
        return 'Session expirée. Veuillez vous reconnecter.';
      case 403:
        return 'Accès refusé.';
      case 404:
        return 'Ressource introuvable.';
      case 500:
        return 'Erreur serveur. Réessayez dans un instant.';
      default:
        if (error.status === 0) {
          return 'Serveur inaccessible. Vérifiez votre connexion.';
        }
    }
  }
  return fallback;
}
