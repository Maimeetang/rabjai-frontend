export interface Category {
  id: number;
  accountId: number;
  categoryId: number;
  name: string;
  type: 'INCOME' | 'EXPENSE';
  isFallback: boolean;
  createdAt: string;
  updatedAt: string;
}
