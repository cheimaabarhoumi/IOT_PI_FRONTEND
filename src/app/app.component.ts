import { Component, OnInit, ViewChild, HostListener } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { MatSidenav } from '@angular/material/sidenav';
import { AuthService } from './services/auth.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  @ViewChild('sidenav') sidenav!: MatSidenav;
  title = 'OleaCare';
  currentUser: any = null;
  isMobile = false;
  isLoginPage = false;

  menuItems: any[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/farmer', exact: true },
    { label: 'Mes Terrains', icon: 'landscape', route: '/farmer', exact: true },
    { label: 'Alertes', icon: 'notifications_active', route: '/farmer/alerts' },
  ];

  adminMenuItems: any[] = [
    { label: 'Vue d\'ensemble', icon: 'analytics', route: '/admin', exact: true },
    { label: 'Utilisateurs', icon: 'people', route: '/admin/users' },
    { label: 'Kits IoT', icon: 'router', route: '/admin/kits' },
    { label: 'Affectations', icon: 'link', route: '/admin/assign' },
  ];

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    this.isMobile = window.innerWidth < 768;
  }

  @HostListener('window:resize')
  onResize(): void {
    const wasMobile = this.isMobile;
    this.isMobile = window.innerWidth < 768;
    if (wasMobile && !this.isMobile && this.sidenav) {
      this.sidenav.open();
    }
    if (!wasMobile && this.isMobile && this.sidenav) {
      this.sidenav.close();
    }
  }

  ngOnInit(): void {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.isLoginPage = event.urlAfterRedirects === '/login' || event.urlAfterRedirects.startsWith('/login');
      this.currentUser = this.authService.isLoggedIn() ? this.authService.getCurrentUser() : null;
      // Fermer automatiquement le sidenav sur mobile après chaque navigation
      if (this.isMobile && this.sidenav) {
        this.sidenav.close();
      }
    });

    // Initialisation immédiate
    this.isLoginPage = this.router.url === '/login' || this.router.url.startsWith('/login');
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
    } else {
      this.currentUser = this.authService.getCurrentUser();
    }
  }

  getMenuItems(): any[] {
    if (this.currentUser?.role === 'admin') {
      return this.adminMenuItems;
    }
    return this.menuItems;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  navigateTo(route: string): void {
    this.router.navigate([route]);
    if (this.isMobile) {
      this.sidenav.close();
    }
  }
}

