import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Category } from './category.model';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private http = inject(HttpClient);

  findAll(accountId: number) {
    return this.http.get<Category[]>(`/api/categories/account/${accountId}`);
  }
}
