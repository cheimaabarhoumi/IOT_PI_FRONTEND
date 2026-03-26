import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../services/api.service';
import { Prediction } from '../models';

@Component({
  selector: 'app-predictions',
  templateUrl: './predictions.component.html',
  styleUrls: ['./predictions.component.scss']
})
export class PredictionsComponent implements OnInit {
  predictions: Prediction[] = [];
  terrainId: string | null = null;
  loading = true;
  error = '';
  currentPage = 0;
  pageSize = 10;
  total = 0;

  displayedColumns: string[] = ['createdAt', 'quality_grade', 'maturity_index', 'quality_score', 'total_oil_liters', 'optimal_harvest_date'];

  constructor(
    private route: ActivatedRoute,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    this.terrainId = this.route.snapshot.paramMap.get('id');
    if (this.terrainId) {
      this.loadPredictions();
    }
  }

  loadPredictions(): void {
    if (!this.terrainId) return;

    this.loading = true;
    this.error = '';

    this.apiService.getAllPredictions(
      this.terrainId,
      this.currentPage * this.pageSize,
      this.pageSize
    ).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.predictions = response.data;
          this.total = response.pagination?.total || 0;
        }
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load predictions';
        this.loading = false;
      }
    });
  }

  getQualityColor(grade: string): string {
    switch(grade) {
      case 'Extra_Vierge': return '#4CAF50';
      case 'Vierge': return '#FFC107';
      case 'Lampante': return '#F44336';
      default: return '#999';
    }
  }

  onPageChange(event: any): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadPredictions();
  }
}
