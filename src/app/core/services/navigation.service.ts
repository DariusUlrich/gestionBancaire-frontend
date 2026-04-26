/**
 * ennediBank/src/app/core/services/navigation.service.ts
 *
 * Service responsable de la gestion centralisée de la configuration du header
 * (titre, description, image de fond) en fonction de la route active.
 *
 * Conception :
 * - Interface `PageConfig` pour typer les configurations de page.
 * - Exposition d'un Observable `page$` pour permettre aux composants de s'abonner.
 * - Extraction automatique de `data.pageConfig` depuis la route la plus profonde
 *   lors des événements de navigation (NavigationEnd).
 *
 * Remarques :
 * - Les images référencées dans les `bgImage` doivent être disponibles dans `assets/`.
 * - Le service est fourni en racine (`providedIn: 'root'`) pour être réutilisable
 *   dans toute l'application.
 */

import { Injectable } from '@angular/core';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';
import { filter } from 'rxjs/operators';

export interface PageConfig {
  title: string;
  description: string;
  bgImage: string;
}

@Injectable({
  providedIn: 'root'
})
export class NavigationService {
  // Configuration par défaut utilisée quand aucune config n'est fournie par la route
  private readonly defaultConfig: PageConfig = {
    title: 'Tableau de bord',
    description: "Vue d'ensemble de votre plateforme bancaire",
    bgImage: 'assets/images/desert-default.jpg'
  };

  // Subject privé qui contient la config courante
  private pageSubject = new BehaviorSubject<PageConfig>(this.defaultConfig);

  // Observable public : composants s'abonnent à celui-ci pour réagir aux changements
  public page$: Observable<PageConfig> = this.pageSubject.asObservable();

  constructor(private router: Router, private activatedRoute: ActivatedRoute) {
    // Écoute des événements de navigation pour appliquer la configuration fournie
    // dans `data.pageConfig` de la route active (la plus profonde).
    this.router.events
      .pipe(filter(evt => evt instanceof NavigationEnd))
      .subscribe(() => {
        const deepest = this.getDeepestRoute(this.activatedRoute);
        const cfg = deepest.snapshot.data?.['pageConfig'] as PageConfig | undefined;

        if (cfg && this.isValidConfig(cfg)) {
          this.pageSubject.next(cfg);
        } else {
          // Si aucune configuration fournie ou mal formée, revenir à la config par défaut
          this.pageSubject.next(this.defaultConfig);
        }
      });
  }

  /**
   * Permet de définir manuellement la configuration de la page (ex: actions programmatique).
   */
  setPageConfig(cfg: PageConfig): void {
    if (this.isValidConfig(cfg)) {
      this.pageSubject.next(cfg);
    } else {
      console.warn('NavigationService.setPageConfig: configuration invalide reçue', cfg);
    }
  }

  /**
   * Récupère la configuration courante synchroniquement.
   */
  getCurrentConfig(): PageConfig {
    return this.pageSubject.value;
  }

  /**
   * Retourne la route la plus profonde (child le plus enfoui) à partir d'une route donnée.
   */
  private getDeepestRoute(route: ActivatedRoute): ActivatedRoute {
    let current = route;
    while (current.firstChild) {
      current = current.firstChild;
    }
    return current;
  }

  /**
   * Validation minimale de la config reçue.
   */
  private isValidConfig(cfg: any): cfg is PageConfig {
    return cfg
      && typeof cfg.title === 'string'
      && typeof cfg.description === 'string'
      && typeof cfg.bgImage === 'string';
  }
}
