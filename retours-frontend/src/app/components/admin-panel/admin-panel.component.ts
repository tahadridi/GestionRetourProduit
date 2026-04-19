import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-panel.component.html',
  styleUrls: ['./admin-panel.component.css']
})
export class AdminPanelComponent implements OnInit {
  activeTab = 'users';
  users: any[] = [];
  products: any[] = [];
  loading = true;

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    // TODO: Replace with actual API calls
    // this.userService.getAllUsers().subscribe(...)
    // this.productService.getAllProducts().subscribe(...)
    setTimeout(() => {
      this.users = [];
      this.products = [];
      this.loading = false;
    }, 500);
  }

  switchTab(tab: string): void {
    this.activeTab = tab;
  }

  createUser(): void {
    // TODO: Navigate to create user form
    console.log('Create new user');
  }

  editUser(userId: number): void {
    // TODO: Navigate to edit user form
    console.log('Edit user:', userId);
  }

  deactivateUser(userId: number): void {
    // TODO: Call API to deactivate user
    console.log('Deactivate user:', userId);
  }

  createProduct(): void {
    // TODO: Navigate to create product form
    console.log('Create new product');
  }

  editProduct(productId: number): void {
    // TODO: Navigate to edit product form
    console.log('Edit product:', productId);
  }

  deleteProduct(productId: number): void {
    // TODO: Call API to delete product
    console.log('Delete product:', productId);
  }
}
