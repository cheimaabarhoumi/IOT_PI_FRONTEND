import { Component, OnInit } from '@angular/core';
import { ApiService } from '../services/api.service';
import { Alert } from '../models';

@Component({
  selector: 'app-alerts',
  templateUrl: './alerts.component.html',
  styleUrls: ['./alerts.component.scss']
})
export class AlertsComponent implements OnInit {
  alerts: Alert[] = [];
  loading = true;
  error = '';
  currentPage = 0;
  pageSize = 10;
  total = 0;

  displayedColumns: string[] = ['type', 'message', 'terrainId', 'createdAt', 'read', 'actions'];

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadAlerts();
  }

  loadAlerts(): void {
    this.loading = true;
    this.error = '';

    this.apiService.getAlerts(
      this.currentPage * this.pageSize,
      this.pageSize
    ).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.alerts = response.data;
          this.total = response.pagination?.total || 0;
        }
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load alerts';
        this.loading = false;
      }
    });
  }

  getAlertTypeIcon(type: string): string {
    switch(type) {
      case 'harvest': return 'local_offer';
      case 'battery': return 'battery_alert';
      case 'offline': return 'cloud_off';
      case 'soil': return 'water';
      default: return 'notifications';
    }
  }

  getAlertTypeColor(type: string): string {
    switch(type) {
      case 'harvest': return 'accent';
      case 'battery': return 'warn';
      case 'offline': return 'warn';
      case 'soil': return 'primary';
      default: return 'primary';
    }
  }

  markAsRead(alert: Alert): void {
    if (!alert.read) {
      this.apiService.markAlertAsRead(alert._id).subscribe({
        next: () => {
          alert.read = true;
        }
      });
    }
  }

  onPageChange(event: any): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadAlerts();
  }
}
