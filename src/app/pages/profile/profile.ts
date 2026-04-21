import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../Services/auth.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './profile.html',
  styleUrls: ['./profile.css']
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  userId: string | null = null;
  avatarUrl: string | null = null;
  avatarInput = '';
  editingAvatar = false;

  constructor(
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    this.userId = localStorage.getItem('userId');
    this.avatarUrl = localStorage.getItem('avatarUrl_' + this.userId);
    this.cdr.detectChanges();
  }

  saveAvatar(): void {
    if (this.avatarInput.trim()) {
      this.avatarUrl = this.avatarInput.trim();
      localStorage.setItem('avatarUrl_' + this.userId, this.avatarUrl);
      this.editingAvatar = false;
      this.avatarInput = '';
      this.cdr.detectChanges();
    }
  }

  logout(): void {
    this.authService.logout();
  }
}