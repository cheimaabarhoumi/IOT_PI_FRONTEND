import { Component, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiService } from '../services/api.service';
import { DialogService } from '../services/dialog.service';
import { User } from '../models';

@Component({
  selector: 'app-admin-users',
  templateUrl: './admin-users.component.html',
  styleUrls: ['./admin-users.component.scss']
})
export class AdminUsersComponent implements OnInit {
  users: User[] = [];
  loading = false;
  displayedColumns = ['email', 'firstName', 'role', 'farmName', 'createdAt', 'actions'];

  constructor(
    private apiService: ApiService,
    private dialogService: DialogService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.apiService.getUsers(0, 100).subscribe({
      next: (res) => {
        if (res?.success && res.data) this.users = res.data;
        this.loading = false;
      },
      error: () => {
        this.showError('Erreur lors du chargement des utilisateurs');
        this.loading = false;
      }
    });
  }

  async openCreateDialog(): Promise<void> {
    const result = await this.dialogService.openUserDialog();
    if (!result) return;
    try {
      await this.apiService.createUser(result).toPromise();
      this.showSuccess('Utilisateur créé avec succès');
      this.loadUsers();
    } catch (err: any) {
      this.showError(err?.error?.message || 'Erreur lors de la création');
    }
  }

  async openEditDialog(user: User): Promise<void> {
    const result = await this.dialogService.openUserDialog(user);
    if (!result) return;
    try {
      await this.apiService.updateUser(user._id || user.id!, result).toPromise();
      this.showSuccess('Utilisateur mis à jour');
      this.loadUsers();
    } catch (err: any) {
      this.showError(err?.error?.message || 'Erreur lors de la mise à jour');
    }
  }

  async deleteUser(user: User): Promise<void> {
    const confirmed = await this.dialogService.openDeleteConfirm(`${user.firstName} ${user.lastName}`);
    if (!confirmed) return;
    try {
      await this.apiService.deleteUser(user._id || user.id!).toPromise();
      this.showSuccess('Utilisateur supprimé');
      this.loadUsers();
    } catch (err: any) {
      this.showError(err?.error?.message || 'Erreur lors de la suppression');
    }
  }

  getRoleColor(role: string): string {
    return role === 'admin' ? 'primary' : 'accent';
  }

  private showSuccess(msg: string): void {
    this.snackBar.open(msg, 'Fermer', { duration: 4000, horizontalPosition: 'end', verticalPosition: 'top' });
  }

  private showError(msg: string): void {
    this.snackBar.open(msg, 'Fermer', { duration: 4000, horizontalPosition: 'end', verticalPosition: 'top', panelClass: ['error-snackbar'] });
  }
}
