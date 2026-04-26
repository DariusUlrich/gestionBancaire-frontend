// src/app/layout/admin-layout/admin-layout.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { AdminSidebarComponent } from '../admin-sidebar/admin-sidebar.component';
import { AdminHeaderComponent } from '../admin-header/admin-header.component';
import { ToastComponent } from '../../shared/components/toast/toast.component';
import { LoaderComponent } from '../../shared/components/loader/loader.component';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    AdminSidebarComponent,
    AdminHeaderComponent,
    ToastComponent,
    LoaderComponent
  ],
  template: `
    <app-loader></app-loader>
    <app-toast></app-toast>

    <div class="layout-wrapper" [class.sidebar-collapsed]="sidebarCollapsed">
      <app-admin-sidebar
        [collapsed]="sidebarCollapsed"
        [mobileOpen]="mobileSidebarOpen"
        (closeMobile)="mobileSidebarOpen = false"
        (toggle)="sidebarCollapsed = !sidebarCollapsed">
      </app-admin-sidebar>

      <div class="layout-main">
        <app-admin-header
          [sidebarCollapsed]="sidebarCollapsed"
          (toggleSidebar)="sidebarCollapsed = !sidebarCollapsed"
          (toggleMobileSidebar)="mobileSidebarOpen = !mobileSidebarOpen">
        </app-admin-header>

        <main class="layout-content">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .layout-wrapper {
      display: flex;
      min-height: 100vh;
    }
    .layout-main {
      flex: 1;
      margin-left: var(--sidebar-width);
      transition: margin-left 0.3s ease;
      min-width: 0;
    }
    .layout-wrapper.sidebar-collapsed .layout-main {
      margin-left: var(--sidebar-collapsed);
    }
    .layout-content {
      padding: 24px;
      max-width: 1280px;
      margin: 0 auto;
    }
    @media (max-width: 767px) {
      .layout-main { margin-left: 0 !important; }
      .layout-content { padding: 16px; }
    }
    @media (min-width: 768px) and (max-width: 1023px) {
      .layout-main { margin-left: var(--sidebar-collapsed); }
    }
  `]
})
export class AdminLayoutComponent {
  sidebarCollapsed = false;
  mobileSidebarOpen = false;
}
