import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-edit-transaction',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './edit-transaction.html',
})
export class EditTransaction {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  accountId = this.route.parent?.snapshot.paramMap.get('accountId');
  transactionId = this.route.snapshot.paramMap.get('transactionId');

  // Mock
  categories = [
    { id: 1, name: 'อาหารและเครื่องดื่ม' },
    { id: 2, name: 'เดินทาง' },
    { id: 3, name: 'ช้อปปิ้ง' },
    { id: 4, name: 'เงินเดือน' },
    { id: 5, name: 'อื่น ๆ' },
  ];

  // Mock
  form = this.fb.group({
    description: ['เงินได้', Validators.required],
    type: ['EXPENSE', Validators.required],
    categoryId: [null as number | null, Validators.required],
    amount: [30000, [Validators.required, Validators.min(0.01)]],
    transactionDate: [this.getLocalDateTime(), Validators.required],
  });

  private getLocalDateTime(): string {
    const date = new Date();
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
  }

  setType(type: 'EXPENSE' | 'INCOME') {
    this.form.patchValue({
      type,
      categoryId: null,
    });
  }

  get isExpense(): boolean {
    return this.form.get('type')?.value === 'EXPENSE';
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = this.form.getRawValue();

    console.log({
      accountId: this.accountId,
      transactionId: this.transactionId,
      ...payload,
    });

    // TODO: เรียก TransactionService เพื่อบันทึกข้อมูล
  }

  onDelete() {
    if (!confirm('ต้องการลบรายการนี้ใช่หรือไม่?')) return;

    // TODO: เรียก TransactionService เพื่อลบรายการ
  }

  onCancel() {
    this.router.navigate(['/liff', this.accountId, 'transactions']);
  }
}
