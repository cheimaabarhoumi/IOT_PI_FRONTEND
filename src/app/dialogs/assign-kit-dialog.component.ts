import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-assign-kit-dialog',
  template: `
    <h2 mat-dialog-title>
      <mat-icon style="vertical-align:middle;margin-right:8px;color:#667eea">link</mat-icon>
      Affecter le Kit <strong>{{ data.kit.kitId }}</strong>
    </h2>

    <mat-dialog-content>
      <form [formGroup]="assignForm">

        <!-- Sélection agriculteur -->
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Agriculteur</mat-label>
          <mat-select formControlName="farmerId" (selectionChange)="onFarmerChange($event)">
            <mat-option value="">— Non assigné —</mat-option>
            <mat-option *ngFor="let u of farmers" [value]="u._id || u.id">
              <mat-icon style="font-size:16px;vertical-align:middle">agriculture</mat-icon>
              {{ u.firstName }} {{ u.lastName }} — {{ u.email }}
              <span *ngIf="u.farmName"> ({{ u.farmName }})</span>
            </mat-option>
          </mat-select>
          <mat-error>Veuillez sélectionner un agriculteur</mat-error>
        </mat-form-field>

        <!-- Sélection terrain (facultatif) -->
        <mat-form-field appearance="outline" class="full-width" *ngIf="farmerTerrains.length > 0">
          <mat-label>Terrain (optionnel)</mat-label>
          <mat-select formControlName="terrainId">
            <mat-option value="">— Aucun terrain —</mat-option>
            <mat-option *ngFor="let t of farmerTerrains" [value]="t._id">
              <mat-icon style="font-size:16px;vertical-align:middle">landscape</mat-icon>
              {{ t.name }}
              <span *ngIf="t.variety"> — {{ t.variety }}</span>
              <span *ngIf="t.surface_hectares"> — {{ t.surface_hectares }} ha</span>
            </mat-option>
          </mat-select>
        </mat-form-field>

        <div class="info-hint" *ngIf="assignForm.value.farmerId && farmerTerrains.length === 0 && !loadingTerrains">
          <mat-icon>info</mat-icon>
          Cet agriculteur n'a pas encore de terrains — le kit peut quand même être affecté.
        </div>
        <mat-progress-bar *ngIf="loadingTerrains" mode="indeterminate"></mat-progress-bar>

      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Annuler</button>
      <button mat-raised-button color="primary" (click)="onSubmit()" [disabled]="assignForm.invalid">
        <mat-icon>save</mat-icon>
        Affecter
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .full-width { width: 100%; margin-bottom: 16px; display: block; }
    mat-dialog-content { min-width: 460px; padding-top: 8px !important; }
    .info-hint {
      display: flex; align-items: center; gap: 8px;
      color: #888; font-size: 13px; padding: 8px;
      background: #f5f5f5; border-radius: 6px; margin-bottom: 12px;
      mat-icon { font-size: 18px; width: 18px; height: 18px; }
    }
  `]
})
export class AssignKitDialogComponent implements OnInit {
  assignForm: FormGroup;
  farmers: any[] = [];
  farmerTerrains: any[] = [];
  loadingTerrains = false;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<AssignKitDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { kit: any; users: any[]; terrains: any[] }
  ) {
    this.assignForm = this.fb.group({
      farmerId: ['', Validators.required],
      terrainId: ['']
    });
  }

  ngOnInit(): void {
    this.farmers = (this.data.users || []).filter(u => u.role === 'farmer');

    // Pré-remplir si déjà assigné
    if (this.data.kit.assignedTo) {
      const farmerId = this.data.kit.assignedTo._id || this.data.kit.assignedTo;
      this.assignForm.patchValue({ farmerId });
      this.loadTerrainsByFarmer(farmerId);
    }
  }

  onFarmerChange(event: any): void {
    this.assignForm.patchValue({ terrainId: '' });
    this.farmerTerrains = [];
    if (event.value) {
      this.loadTerrainsByFarmer(event.value);
    }
  }

  loadTerrainsByFarmer(farmerId: string): void {
    this.loadingTerrains = true;
    this.farmerTerrains = (this.data.terrains || []).filter(
      (t: any) => {
        const uid = t.userId?._id || t.userId;
        return uid === farmerId;
      }
    );
    this.loadingTerrains = false;

    // Pré-sélectionner le terrain actuel si existe
    if (this.data.kit.terrainId) {
      const terrainId = this.data.kit.terrainId?._id || this.data.kit.terrainId;
      this.assignForm.patchValue({ terrainId });
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSubmit(): void {
    if (this.assignForm.valid) {
      const raw = this.assignForm.getRawValue();
      this.dialogRef.close({
        farmerId: raw.farmerId || null,
        terrainId: raw.terrainId || null
      });
    }
  }
}
