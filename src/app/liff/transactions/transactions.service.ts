import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Transaction } from './transactions.model';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class TransactionService {
  private http = inject(HttpClient);

  findAll(accountId: number, startDate: string, endDate: string) {
    return this.http.get<Transaction[]>(`/api/transactions/account/${accountId}`, {
      params: {
        startDate,
        endDate,
      },
    });
  }

  findOne(id: number) {
    return this.http.get<Transaction>(`/api/transactions/${id}`);
  }

  async update(
    id: number,
    payload?: {
      categoryId?: number;
      description?: string;
      // transactionDate?: string;
      amount?: string;
    },
  ) {
    return firstValueFrom(this.http.patch<Transaction>(`api/transactions/${id}`, payload));
  }
}
