import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../Services/cart.service';
import { AuthService } from '../../Services/auth.service';
import { OrderService } from '../../Services/order.service';
import { CartItem } from '../../models/cart-item.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './cart.html',
  styleUrls: ['./cart.css']
})
export class CartComponent implements OnInit {
  cartItems: CartItem[] = [];
  loading = true;
  toastMsg = '';
  toastType: 'success' | 'error' = 'success';
  placingOrder = false;

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private orderService: OrderService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
  const user = this.authService.getCurrentUser();
  if (!user) return;

  this.cartService.getCartItems(user.id).subscribe({
    next: (items) => {
      // filter manually in case userId is stored as string
      this.cartItems = items.filter(
        i => String(i.userId) === String(user.id)
      );
      this.loading = false;
      this.cdr.detectChanges();
    },
    error: () => {
      this.loading = false;
      this.cdr.detectChanges();
    }
  });
}

  updateQuantity(item: CartItem): void {
    if (item.quantity < 1) item.quantity = 1;
    this.cartService.updateQuantity(item.id, item.quantity).subscribe();
  }

  removeItem(id: number): void {
    this.cartService.removeFromCart(id).subscribe({
      next: () => {
        this.cartItems = this.cartItems.filter(i => i.id !== id);
        this.cdr.detectChanges();
        this.showToast('Item removed', 'success');
      }
    });
  }

  getTotal(): number {
    return this.cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  }

  placeOrder(): void {
    const user = this.authService.getCurrentUser();
    if (!user || this.cartItems.length === 0) return;

    this.placingOrder = true;
    const order = {
      userId: user.id,
      total: this.getTotal(),
      status: 'pending' as const,
      date: new Date().toISOString().split('T')[0],
      items: this.cartItems.map(i => ({
        productId: i.productId,
        name: i.name,
        quantity: i.quantity,
        price: i.price
      }))
    };

    this.orderService.placeOrder(order).subscribe({
      next: () => {
        this.cartItems.forEach(i => this.cartService.removeFromCart(i.id).subscribe());
        this.cartItems = [];
        this.cartService.clearCart();
        this.placingOrder = false;
        this.cdr.detectChanges();
        this.showToast('Order placed successfully! 🎉', 'success');
      },
      error: () => {
        this.placingOrder = false;
        this.showToast('Failed to place order', 'error');
      }
    });
  }

  showToast(msg: string, type: 'success' | 'error'): void {
    this.toastMsg = msg;
    this.toastType = type;
    setTimeout(() => { this.toastMsg = ''; this.cdr.detectChanges(); }, 2500);
  }
}