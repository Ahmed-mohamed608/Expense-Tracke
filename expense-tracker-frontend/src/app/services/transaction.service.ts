import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  TransactionsResponse,
  TransactionResponse,
  MonthlyReportResponse,
} from '../models/transaction.model';

@Injectable({
  providedIn: 'root',
})
export class TransactionService {
  private apiUrl = `${environment.apiUrl}/transactions`;

  constructor(private http: HttpClient) {}

  getAllTransactions(params?: {
    page?: number;
    limit?: number;
    sort?: string;
    type?: string;
    category?: string;
  }): Observable<TransactionsResponse> {
    let httpParams = new HttpParams();

    if (params) {
      Object.keys(params).forEach((key) => {
        const value = (params as any)[key];
        if (value !== undefined && value !== null && value !== '') {
          httpParams = httpParams.set(key, value);
        }
      });
    }

    return this.http.get<TransactionsResponse>(this.apiUrl, {
      params: httpParams,
    });
  }

  getTransactionById(id: string): Observable<TransactionResponse> {
    return this.http.get<TransactionResponse>(`${this.apiUrl}/${id}`);
  }

  createTransaction(formData: FormData): Observable<TransactionResponse> {
    return this.http.post<TransactionResponse>(this.apiUrl, formData);
  }

  updateTransaction(
    id: string,
    formData: FormData
  ): Observable<TransactionResponse> {
    return this.http.patch<TransactionResponse>(
      `${this.apiUrl}/${id}`,
      formData
    );
  }

  deleteTransaction(id: string): Observable<TransactionResponse> {
    return this.http.delete<TransactionResponse>(`${this.apiUrl}/${id}`);
  }

  getMonthlyReport(): Observable<MonthlyReportResponse> {
    return this.http.get<MonthlyReportResponse>(
      `${this.apiUrl}/monthly-report`
    );
  }
}