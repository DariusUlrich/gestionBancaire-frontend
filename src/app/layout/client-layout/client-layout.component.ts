// src/app/layout/client-layout/client-layout.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { ClientSidebarComponent } from '../client-sidebar/client-sidebar.component';
import { ClientHeaderComponent } from '../client-header/client-header.component';
import { BottomNavComponent } from '../bottom-nav/bottom-nav.component';
import { ToastComponent } from '../../shared/components/toast/toast.component';
import { LoaderComponent } from '../../shared/components/loader/loader.component';

@Component({
  selector: 'app-client-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    ClientSidebarComponent,
    ClientHeaderComponent,
    BottomNavComponent,
    ToastComponent,
    LoaderComponent
  ],
  template: `
    <app-loader></app-loader>
    <app-toast></app-toast>

    <div class="client-wrapper">
      <app-client-sidebar
        [mobileOpen]="sidebarOpen"
        (closeMobile)="sidebarOpen = false">
      </app-client-sidebar>

      <div class="client-main">
        <app-client-header (toggleSidebar)="sidebarOpen = !sidebarOpen"></app-client-header>

        <main class="client-content">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>

    <app-bottom-nav></app-bottom-nav>
  `,
  styles: [`
    .client-wrapper { display: flex; min-height: 100vh; }
    .client-main { flex: 1; margin-left: var(--sidebar-width); min-width: 0; transition: margin-left 0.3s; }
    .client-content { padding: 24px; padding-bottom: 80px; max-width: 1100px; margin: 0 auto; }
    @media (max-width: 1023px) {
      .client-main { margin-left: 0 !important; }
      .client-content { padding: 16px; padding-bottom: 80px; }
    }
  `]
})
export class ClientLayoutComponent {
  sidebarOpen = false;
}
