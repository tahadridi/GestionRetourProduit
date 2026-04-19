import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductReturn } from '../../models';

@Component({
  selector: 'app-returns-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './returns-list.component.html',
  styleUrls: ['./returns-list.component.css']
})
export class ReturnsListComponent implements OnInit {
  returns: ProductReturn[] = [];
  loading = true;
  selectedStatus = '';

  statusOptions = [
    { value: '', label: 'Tous les statuts' },
    { value: 'INITIE', label: 'Initié' },
    { value: 'EN_ATTENTE_QUALITE', label: 'En attente qualité' },
    { value: 'APPROUVE', label: 'Approuvé' },
    { value: 'REJETE', label: 'Rejeté' },
    { value: 'TRAITE', label: 'Traité' }
  ];

  ngOnInit(): void {
    this.loadReturns();
  }

  loadReturns(): void {
    this.loading = true;
    // TODO: Replace with actual API call
    // this.returnsService.getReturns(this.selectedStatus).subscribe(...)
    setTimeout(() => {
      this.returns = [];
      this.loading = false;
    }, 500);
  }

  onStatusChange(): void {
    this.loadReturns();
  }

  viewDetail(returnId: number): void {
    // TODO: Navigate to detail view
    console.log('View detail for return:', returnId);
  }

  updateStatus(returnId: number, newStatus: string): void {
    // TODO: Call API to update status
    console.log('Update status for return:', returnId, newStatus);
  }
}
