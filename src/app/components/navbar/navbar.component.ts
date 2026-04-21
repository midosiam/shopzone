import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '../../Services/auth.service';
import { CartService } from '../../Services/cart.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {
  isLoggedIn = false;
  userName = '';
  userInitial = '';
  menuOpen = false;
  dropdownOpen = false;
  cartCount$!: Observable<number>;
  avatarUrl: string | null = null;

  constructor(
    private authService: AuthService,
    private cartService: CartService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cartCount$ = this.cartService.cartCount;
    this.refreshAuth();

    this.router.events.subscribe(() => {
      this.refreshAuth();
    });
  }

  refreshAuth(): void {
  this.isLoggedIn = this.authService.isLoggedIn();
  const user = this.authService.getCurrentUser();
  if (user) {
    this.userName = user.name;
    this.userInitial = user.name.charAt(0).toUpperCase();
    this.avatarUrl = localStorage.getItem('avatarUrl_' + user.id);
  }
}

  toggleMenu(): void { this.menuOpen = !this.menuOpen; }
  toggleDropdown(): void { this.dropdownOpen = !this.dropdownOpen; }
  closeDropdown(): void { this.dropdownOpen = false; }

  logout(): void {
    this.authService.logout();
    this.isLoggedIn = false;
    this.cartService.clearCart();
    this.dropdownOpen = false;
    this.menuOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocClick(e: MouseEvent): void {
    const target = e.target as HTMLElement;
    if (!target.closest('.nav-user')) this.dropdownOpen = false;
    if (!target.closest('.nav-links') && !target.closest('.hamburger')) this.menuOpen = false;
  }
}