import {
  Component,
  OnInit,
  AfterViewInit,
  ViewChild,
  ElementRef,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TransactionService } from '../../services/transaction.service';
import { NavBar } from '../../shared/nav-bar/nav-bar';
import {
  Transaction,
  MonthlyReport,
} from '../../models/transaction.model';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

interface CategoryTotal {
  category: string;
  amount: number;
  percentage: number;
  color: string;
}

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const CATEGORY_COLORS: Record<string, string> = {
  food: '#e74c3c',
  transport: '#3498db',
  shopping: '#f39c12',
  entertainment: '#9b59b6',
  salary: '#2ecc71',
  other: '#95a5a6',
};

@Component({
  selector: 'app-report',
  imports: [CommonModule, NavBar],
  templateUrl: './report.html',
  styleUrl: './report.css',
})
export class Report implements OnInit, AfterViewInit {
  @ViewChild('monthlyChart') chartRef!: ElementRef<HTMLCanvasElement>;

  transactions: Transaction[] = [];
  monthlyReport: MonthlyReport[] = [];

  totalSpent = 0;
  totalEarned = 0;
  totalSaved = 0;

  categoryTotals: CategoryTotal[] = [];

  private chart: Chart | null = null;

  constructor(
    private transactionService: TransactionService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.transactionService
      .getAllTransactions({ limit: 1000 })
      .subscribe({
        next: (res) => {
          this.transactions = res.data.transactions;
          this.calculateSummary();
          this.calculateCategoryTotals();
          this.cdr.detectChanges();
        },
        error: (err) => console.error('Failed to load transactions', err),
      });

    this.transactionService.getMonthlyReport().subscribe({
      next: (res) => {
        this.monthlyReport = res.data.report;
        this.renderChart();
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Failed to load monthly report', err),
    });
  }

  ngAfterViewInit(): void {
    // Chart will render once monthly report data arrives (see renderChart calls above)
  }

  calculateSummary(): void {
    this.totalEarned = this.transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    this.totalSpent = this.transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    this.totalSaved = this.totalEarned - this.totalSpent;
  }

  calculateCategoryTotals(): void {
    const expenseTransactions = this.transactions.filter(
      (t) => t.type === 'expense'
    );

    const totalsMap: Record<string, number> = {};
    expenseTransactions.forEach((t) => {
      totalsMap[t.category] = (totalsMap[t.category] || 0) + t.amount;
    });

    const maxAmount = Math.max(...Object.values(totalsMap), 1);

    this.categoryTotals = Object.entries(totalsMap)
      .map(([category, amount]) => ({
        category: category.charAt(0).toUpperCase() + category.slice(1),
        amount,
        percentage: (amount / maxAmount) * 100,
        color: CATEGORY_COLORS[category] || '#95a5a6',
      }))
      .sort((a, b) => b.amount - a.amount);
  }

  renderChart(): void {
    if (!this.chartRef || this.monthlyReport.length === 0) {
      // Retry shortly if the canvas isn't ready yet
      setTimeout(() => this.renderChart(), 100);
      return;
    }

    const labels = this.monthlyReport.map((r) => MONTH_NAMES[r.month - 1]);
    const incomeData = this.monthlyReport.map((r) => r.income);
    const expenseData = this.monthlyReport.map((r) => r.expense);

    if (this.chart) {
      this.chart.destroy();
    }

    this.chart = new Chart(this.chartRef.nativeElement, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Income',
            data: incomeData,
            backgroundColor: '#2ecc71',
            borderRadius: 4,
          },
          {
            label: 'Expense',
            data: expenseData,
            backgroundColor: '#e74c3c',
            borderRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
          },
        },
        scales: {
          y: {
            beginAtZero: true,
          },
        },
      },
    });
  }
}