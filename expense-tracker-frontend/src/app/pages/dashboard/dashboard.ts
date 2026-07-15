import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TransactionService } from '../../services/transaction.service';
import { AuthService } from '../../services/auth.service';
import { NavBar } from '../../shared/nav-bar/nav-bar';
import {
  Transaction,
  TransactionType,
  TransactionCategory,
} from '../../models/transaction.model';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, FormsModule, NavBar],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  userName = '';
  transactions: Transaction[] = [];
  totalIncome = 0;
  totalExpense = 0;
  totalBalance = 0;

  // Quick add form fields
  description = '';
  amount: number | null = null;
  type: TransactionType = 'expense';
  category: TransactionCategory = 'other';
  errorMessage = '';
  isLoading = false;

  constructor(
    private transactionService: TransactionService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    this.userName = user?.name || 'there';
    this.loadTransactions();
  }

  loadTransactions(): void {
    this.transactionService
      .getAllTransactions({ limit: 100, sort: '-createdAt' })
      .subscribe({
        next: (res) => {
          this.transactions = res.data.transactions;
          this.calculateTotals();
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Failed to load transactions', err);
        },
      });
  }

  calculateTotals(): void {
    this.totalIncome = this.transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    this.totalExpense = this.transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    this.totalBalance = this.totalIncome - this.totalExpense;
  }

  onAddTransaction(): void {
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
    formData.append('date', new Date().toISOString());

    this.transactionService.createTransaction(formData).subscribe({
      next: () => {
        this.isLoading = false;
        this.description = '';
        this.amount = null;
        this.type = 'expense';
        this.category = 'other';
        this.loadTransactions();
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage =
          err.error?.message || 'Failed to add transaction';
      },
    });
  }

  get recentTransactions(): Transaction[] {
    return this.transactions.slice(0, 5);
  }

  deleteTransaction(id: string, event: Event): void {
    event.stopPropagation();

    if (!confirm('Are you sure you want to delete this transaction?')) {
      return;
    }

    this.transactionService.deleteTransaction(id).subscribe({
      next: () => {
        this.loadTransactions();
      },
      error: (err) => {
        console.error('Failed to delete transaction', err);
      },
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}