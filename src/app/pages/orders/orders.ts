import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OrderService } from '../../Services/order.service';
import { AuthService } from '../../Services/auth.service';
import { Order } from '../../models/order.model';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './orders.html',
  styleUrls: ['./orders.css']
})
export class OrdersComponent implements OnInit {
  orders: Order[] = [];
  loading = true;
  expandedOrders: Set<number> = new Set();

  constructor(
    private orderService: OrderService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
  const user = this.authService.getCurrentUser();
  if (!user) return;

  this.orderService.getOrders(user.id).subscribe({
    next: (orders) => {
      this.orders = orders
        .filter(o => String(o.userId) === String(user.id))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      this.loading = false;
      this.cdr.detectChanges();
    },
    error: () => {
      this.loading = false;
      this.cdr.detectChanges();
    }
  });
}

  toggleExpand(id: number): void {
    this.expandedOrders.has(id)
      ? this.expandedOrders.delete(id)
      : this.expandedOrders.add(id);
  }

  isExpanded(id: number): boolean {
    return this.expandedOrders.has(id);
  }
}