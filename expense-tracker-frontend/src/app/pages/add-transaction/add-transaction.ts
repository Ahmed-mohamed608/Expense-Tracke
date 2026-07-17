import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TransactionService } from '../../services/transaction.service';
import { NavBar } from '../../shared/nav-bar/nav-bar';
import {
  TransactionType,
  TransactionCategory,
} from '../../models/transaction.model';

@Component({
  selector: 'app-add-transaction',
  imports: [CommonModule, FormsModule, NavBar],
  templateUrl: './add-transaction.html',
  styleUrl: './add-transaction.css',
})
export class AddTransaction {
  description = '';
  amount: number | null = null;
  type: TransactionType = 'expense';
  category: TransactionCategory = 'other';
  date: string = new Date().toISOString().split('T')[0];
  selectedFile: File | null = null;
  errorMessage = '';
  isLoading = false;

  constructor(
    private transactionService: TransactionService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  setType(type: TransactionType): void {
    this.type = type;
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
    }
  }

  onSave(): void {
    this.errorMessage = '';

    if (!this.description || !this.amount) {
      this.errorMessage = 'Please fill in description and amount';
      return;
    }

    this.isLoading = true;

    const formData = new FormData();
    formData.append('description', this.description);
    formData.append('amount', this.amount.toString());
    formData.append('type', this.type);
    formData.append('category', this.category);
    formData.append('date', this.date);

    if (this.selectedFile) {
      formData.append('image', this.selectedFile);
    }

    this.transactionService.createTransaction(formData).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage =
          err.error?.message || 'Failed to add transaction';
        this.cdr.detectChanges();
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/dashboard']);
  }
}