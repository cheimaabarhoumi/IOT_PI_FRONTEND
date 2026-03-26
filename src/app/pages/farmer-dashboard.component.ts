import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../services/auth.service';
import { ApiService } from '../services/api.service';
import { SocketService } from '../services/socket.service';
import { DialogService } from '../services/dialog.service';
import { Terrain, Kit, Alert } from '../models';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-farmer-dashboard',
  templateUrl: './farmer-dashboard.component.html',
  styleUrls: ['./farmer-dashboard.component.scss']
})
export class FarmerDashboardComponent implements OnInit, OnDestroy {
  terrains: Terrain[] = [];
  kits: Kit[] = [];
  alerts: Alert[] = [];
  recentAlerts: Alert[] = [];
  unreadAlertCount = 0;
  loading = true;
  error = '';
  currentUser: any = null;
  private destroy$ = new Subject<void>();

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    private socketService: SocketService,
    private router: Router,
    private dialogService: DialogService,
    private snackBar: MatSnackBar
  ) {
    this.currentUser = this.authService.getCurrentUser();
  }

  ngOnInit(): void {
    this.loadData();
    this.connectSocket();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.socketService.disconnect();
  }

  loadData(): void {
    this.loading = true;
    this.error = '';

    Promise.all([
      this.apiService.getTerrains().toPromise(),
      this.apiService.getMyKits().toPromise(),
      this.apiService.getAlerts().toPromise(),
      this.apiService.getUnreadAlertCount().toPromise()
    ]).then(([terrainsResponse, kitsResponse, alertsResponse, countResponse]) => {
      if (terrainsResponse?.success && terrainsResponse.data) {
        this.terrains = terrainsResponse.data;
      }
      if (kitsResponse?.success && kitsResponse.data) {
        this.kits = kitsResponse.data;
      }
      if (alertsResponse?.success && alertsResponse.data) {
        this.alerts = alertsResponse.data;
        this.recentAlerts = this.alerts.slice(0, 3);
      }
      if (countResponse?.success && countResponse.data) {
        this.unreadAlertCount = countResponse.data.unreadCount;
      }
      this.loading = false;
    }).catch(error => {
      this.error = 'Failed to load data';
      this.loading = false;
      this.showError('Failed to load data');
    });
  }

  connectSocket(): void {
    this.socketService.connect();
    
    this.socketService.alert$
      .pipe(takeUntil(this.destroy$))
      .subscribe(alert => {
        if (alert) {
          this.alerts.unshift(alert);
          this.recentAlerts = this.alerts.slice(0, 3);
          this.unreadAlertCount++;
        }
      });
  }

  // Terrain Management
  async openCreateTerrainDialog(): Promise<void> {
    const result = await this.dialogService.openTerrainDialog();
    if (result) {
      try {
        const response = await this.apiService.createTerrain(result).toPromise();
        this.showSuccess('Terrain created successfully');
        this.loadData();
      } catch (error) {
        this.showError('Failed to create terrain');
      }
    }
  }

  async openEditTerrainDialog(terrain: Terrain): Promise<void> {
    const result = await this.dialogService.openTerrainDialog(terrain);
    if (result) {
      try {
        const response = await this.apiService.updateTerrain(terrain._id!, result).toPromise();
        this.showSuccess('Terrain updated successfully');
        this.loadData();
      } catch (error) {
        this.showError('Failed to update terrain');
      }
    }
  }

  async deleteTerrain(terrain: Terrain): Promise<void> {
    const confirmed = await this.dialogService.openDeleteConfirm(terrain.name);
    if (confirmed) {
      try {
        await this.apiService.deleteTerrain(terrain._id!).toPromise();
        this.showSuccess('Terrain deleted successfully');
        this.loadData();
      } catch (error) {
        this.showError('Failed to delete terrain');
      }
    }
  }

  viewTerrain(terrain: Terrain): void {
    this.router.navigate(['/farmer/terrain', terrain._id]);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  markAlertAsRead(alert: Alert): void {
    if (!alert.read) {
      this.apiService.markAlertAsRead(alert._id).subscribe({
        next: () => {
          alert.read = true;
          this.unreadAlertCount--;
        }
      });
    }
  }

  markAllAlertsAsRead(): void {
    this.alerts.forEach(alert => {
      if (!alert.read) {
        this.apiService.markAlertAsRead(alert._id).subscribe();
      }
    });
    this.unreadAlertCount = 0;
  }

  navigateToAlerts(): void {
    this.router.navigate(['/alerts']);
  }

  navigateToPredictions(): void {
    this.router.navigate(['/farmer/predictions']);
  }

  getKitStatusColor(status: string): string {
    switch(status) {
      case 'active': return 'primary';
      case 'in_stock': return 'accent';
      case 'offline': return 'warn';
      default: return 'primary';
    }
  }

  getAlertTypeIcon(type: string): string {
    switch(type) {
      case 'harvest': return 'local_offer';
      case 'weather': return 'cloud';
      case 'maintenance': return 'build';
      case 'alert': return 'warning';
      default: return 'info';
    }
  }

  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Close', { duration: 4000, horizontalPosition: 'end', verticalPosition: 'top' });
  }

  private showError(message: string): void {
    this.snackBar.open(message, 'Close', { duration: 4000, horizontalPosition: 'end', verticalPosition: 'top', panelClass: ['error-snackbar'] });
  }
}
