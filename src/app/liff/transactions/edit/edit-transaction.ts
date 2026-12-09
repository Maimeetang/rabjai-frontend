import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';
import { CategoryService } from '../../categories/category.service';
import { Category } from '../../categories/category.model';
import { TransactionService } from '../transactions.service';

@Component({
  selector: 'app-edit-transaction',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './edit-transaction.html',
})
export class EditTransaction implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private categoryService = inject(CategoryService);
  private transactionService = inject(TransactionService);

  accountId = Number(this.route.parent?.snapshot.paramMap.get('accountId'));
  transactionId = Number(this.route.snapshot.paramMap.get('transactionId'));

  categories = signal<Category[]>([]);
  loading = signal(false);
  loadError = signal<string | null>(null);

  form = this.fb.group({
    description: ['', Validators.required],
    type: ['EXPENSE' as 'EXPENSE' | 'INCOME', Validators.required],
    categoryId: [null as number | null, Validators.required],
    amount: [null as number | null, [Validators.required, Validators.min(0.01)]],
    transactionDate: [this.toLocalDateTime(new Date()), Validators.required],
  });

  private currentType = toSignal(this.form.controls.type.valueChanges, {
    initialValue: this.form.controls.type.value,
  });

  filteredCategories = computed(() =>
    this.categories().filter((c) => c.type === this.currentType()),
  );

  ngOnInit() {
    this.loadData();
  }

  private loadData() {
    if (!this.accountId || !this.transactionId) return;

    this.loading.set(true);
    this.loadError.set(null);

    forkJoin({
      categories: this.categoryService.findAll(this.accountId),
      transaction: this.transactionService.findOne(this.transactionId),
    }).subscribe({
      next: ({ categories, transaction }) => {
        // ต้อง set categories ก่อน patchValue เพื่อให้ select มี option ให้ match
        this.categories.set(categories);

        this.form.patchValue({
          description: transaction.description,
          type: transaction.category.type,
          categoryId: transaction.categoryId,
          amount: Number(transaction.amount),
          transactionDate: this.toLocalDateTime(new Date(transaction.transactionDate)),
        });

        this.loading.set(false);
      },
      error: () => {
        this.loadError.set('โหลดข้อมูลไม่สำเร็จ');
        this.loading.set(false);
      },
    });
  }

  // แปลง Date เป็นรูปแบบ yyyy-MM-ddTHH:mm ตามเวลาท้องถิ่น (สำหรับ input datetime-local)
  private toLocalDateTime(date: Date): string {
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
  }

  setType(type: 'EXPENSE' | 'INCOME') {
    this.form.patchValue({ type, categoryId: null });
  }

  get isExpense(): boolean {
    return this.form.controls.type.value === 'EXPENSE';
  }

  saving = signal(false);
  saveError = signal<string | null>(null);
  saveSuccess = signal(false);

  private successTimer?: ReturnType<typeof setTimeout>;

  async onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (!this.transactionId) return;

    try {
      const { description, categoryId, amount, transactionDate } = this.form.getRawValue();

      this.saving.set(true);
      this.saveError.set(null);
      this.saveSuccess.set(false);
      clearTimeout(this.successTimer);

      await this.transactionService.update(this.transactionId, {
        description: description ?? undefined,
        categoryId: categoryId ?? undefined,
        amount: String(amount),
        // transactionDate: transactionDate ?? undefined,
      });

      this.saveSuccess.set(true);
      this.form.markAsPristine(); // ถือว่าค่าปัจจุบันคือค่าที่บันทึกแล้ว

      // ซ่อน alert อัตโนมัติ
      this.successTimer = setTimeout(() => this.saveSuccess.set(false), 3000);
    } catch (error) {
      this.saveError.set('บันทึกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
    } finally {
      this.saving.set(false);
    }
  }

  onDelete() {
    if (!confirm('ต้องการลบรายการนี้ใช่หรือไม่?')) return;
    // TODO: เรียก TransactionService.remove(...)
  }

  onCancel() {
    this.router.navigate(['/liff', this.accountId, 'transactions']);
  }
}
