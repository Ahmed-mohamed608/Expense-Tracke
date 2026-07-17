import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { NavBar } from '../../shared/nav-bar/nav-bar';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-admin',
  imports: [CommonModule, NavBar],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class Admin implements OnInit {
  users: User[] = [];
  isLoading = true;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.authService.getAllUsers().subscribe({
      next: (res) => {
        this.users = res.data.users;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage =
          err.error?.message || 'Failed to load users';
        this.cdr.detectChanges();
      },
    });
  }
}