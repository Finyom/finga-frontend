
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export type InventoryTransactionType =
  | 'STOCK_IN'
  | 'STOCK_OUT'
  | 'RETURN'
  | 'DAMAGE'
  | 'ADJUSTMENT';

export interface InventoryRequest {
  quantity: number;
  reason: string;
}

export interface InventoryTransaction {
  id: number;
  productId: number;
  productName: string;
  transactionType: InventoryTransactionType;
  quantity: number;
  reason: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class InventoryService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/products`;

  stockIn(productId: number, request: InventoryRequest):
    Observable<InventoryTransaction> {
    return this.http.post<InventoryTransaction>(
      `${this.apiUrl}/${productId}/inventory/stock-in`,
      request
    );
  }

  stockOut(productId: number, request: InventoryRequest):
    Observable<InventoryTransaction> {
    return this.http.post<InventoryTransaction>(
      `${this.apiUrl}/${productId}/inventory/stock-out`,
      request
    );
  }

  stockReturn(productId: number, request: InventoryRequest):
    Observable<InventoryTransaction> {
    return this.http.post<InventoryTransaction>(
      `${this.apiUrl}/${productId}/inventory/return`,
      request
    );
  }

  reportDamage(productId: number, request: InventoryRequest):
    Observable<InventoryTransaction> {
    return this.http.post<InventoryTransaction>(
      `${this.apiUrl}/${productId}/inventory/damage`,
      request
    );
  }

  adjustStock(productId: number, request: InventoryRequest):
    Observable<InventoryTransaction> {
    return this.http.post<InventoryTransaction>(
      `${this.apiUrl}/${productId}/inventory/adjustment`,
      request
    );
  }

  getTransactionHistory(productId: number):
    Observable<InventoryTransaction[]> {
    return this.http.get<InventoryTransaction[]>(
      `${this.apiUrl}/${productId}/inventory`
    );
  }
}
