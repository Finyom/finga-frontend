import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { Product } from '../../products/models/product';
import { ProductService } from '../../products/services/product';
import {
  InventoryService,
  InventoryTransaction,
  InventoryRequest,
  InventoryTransactionType
} from '../inventory.service';

type InventoryAction =
  | 'STOCK_IN'
  | 'STOCK_OUT'
  | 'RETURN'
  | 'DAMAGE'
  | 'ADJUSTMENT';

@Component({
  selector: 'app-inventory-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './inventory-page.html',
  styleUrl: './inventory-page.scss'
})
export class InventoryPage implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productService = inject(ProductService);
  private readonly inventoryService = inject(InventoryService);
  private readonly cdr = inject(ChangeDetectorRef);

  shopId!: number;
  productId!: number;

  product?: Product;
  transactions: InventoryTransaction[] = [];

  selectedAction: InventoryAction = 'STOCK_IN';
  quantity: number | null = null;
  reason = '';

  loading = false;
  submitting = false;

  successMessage = '';
  errorMessage = '';

  ngOnInit(): void {
    this.shopId = Number(this.route.snapshot.paramMap.get('shopId'));
    this.productId = Number(this.route.snapshot.paramMap.get('productId'));

    if (!this.shopId || !this.productId) {
      this.errorMessage = 'Invalid shop or product ID.';
      return;
    }

    this.loadData();
  }

  loadData(): void {
    this.loading = true;

    this.productService.getProduct(this.shopId, this.productId)
      .subscribe({
        next: product => {
          this.product = product;
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: error => {
          this.loading = false;
          this.errorMessage =
            error.error?.message ?? 'Could not load product.';
          this.cdr.detectChanges();
        }
      });

    this.loadHistory();
  }

  loadHistory(): void {
    this.inventoryService.getTransactionHistory(this.productId)
      .subscribe({
        next: transactions => {
          this.transactions = transactions;
          this.cdr.detectChanges();
        },
        error: error => {
          this.errorMessage =
            error.error?.message ?? 'Could not load inventory history.';
          this.cdr.detectChanges();
        }
      });
  }

  submitMovement(): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (
      this.quantity === null ||
      !Number.isInteger(this.quantity) ||
      this.quantity === 0
    ) {
      this.errorMessage = 'Please enter a valid non-zero quantity.';
      return;
    }

    // Adjustment accepts positive or negative quantities.
    // Other movements require a positive quantity.
    if (this.selectedAction !== 'ADJUSTMENT' && this.quantity < 0) {
      this.errorMessage = 'Quantity must be greater than zero.';
      return;
    }

    const request: InventoryRequest = {
      quantity: this.quantity,
      reason: this.reason.trim()
    };

    this.submitting = true;

    let operation;

    switch (this.selectedAction) {
      case 'STOCK_IN':
        operation = this.inventoryService.stockIn(this.productId, request);
        break;

      case 'STOCK_OUT':
        operation = this.inventoryService.stockOut(this.productId, request);
        break;

      case 'RETURN':
        operation = this.inventoryService.stockReturn(this.productId, request);
        break;

      case 'DAMAGE':
        operation = this.inventoryService.reportDamage(this.productId, request);
        break;

      case 'ADJUSTMENT':
        operation = this.inventoryService.adjustStock(this.productId, request);
        break;
    }

    operation.subscribe({
      next: () => {
        this.submitting = false;
        this.successMessage = 'Inventory movement saved successfully.';

        this.quantity = null;
        this.reason = '';

        this.loadData();
        this.cdr.detectChanges();
      },
      error: error => {
        this.submitting = false;
        this.errorMessage =
          error.error?.message ?? 'Could not save inventory movement.';
        this.cdr.detectChanges();
      }
    });
  }

  onActionChange(): void {
    this.quantity = null;
    this.errorMessage = '';
  }

  getActionLabel(type: InventoryTransactionType): string {
    const labels: Record<InventoryTransactionType, string> = {
      STOCK_IN: 'Stock In',
      STOCK_OUT: 'Stock Out',
      RETURN: 'Return',
      DAMAGE: 'Damage',
      ADJUSTMENT: 'Adjustment'
    };

    return labels[type];
  }

  isLowStock(): boolean {
    return !!this.product &&
      this.product.stock <= this.product.minimumStock;
  }

  goBack(): void {
    this.router.navigate([
      '/shops',
      this.shopId,
      'products',
      this.productId
    ]);
  }
}