export type TransactionType = 'expense' | 'income';

export type TransactionCategory =
  | 'food'
  | 'transport'
  | 'shopping'
  | 'entertainment'
  | 'salary'
  | 'other';

export interface Transaction {
  _id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  date: string;
  image?: string;
  user: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TransactionsResponse {
  status: string;
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
  count: number;
  data: {
    transactions: Transaction[];
  };
}

export interface TransactionResponse {
  status: string;
  message: string;
  data: {
    transaction: Transaction;
  };
}

export interface MonthlyReport {
  year: number;
  month: number;
  income: number;
  expense: number;
  balance: number;
  status: 'Saved' | 'Deficit';
}

export interface MonthlyReportResponse {
  status: string;
  data: {
    report: MonthlyReport[];
  };
}