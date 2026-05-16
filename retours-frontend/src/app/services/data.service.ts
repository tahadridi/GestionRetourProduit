import { Injectable, NgZone, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, interval, Subscription } from 'rxjs';
import { switchMap, distinctUntilChanged } from 'rxjs/operators';
import { ProductDTO } from './product-api.service';

export interface ReturnDTO {
  id: number;
  numeroRetour: string;
  productId: number;
  productNom: string;
  productCode: string;
  clientId: number;
  clientNom: string;
  raison: string;
  etatTraitement: string;
  imageRetourUrl?: string;
  dateCreation: string;
  dateDernierTraitement?: string;
}

@Injectable({ providedIn: 'root' })
export class DataService implements OnDestroy {
  // ── Shared state streams ──────────────────────────────────────────────────
  private returnsSubject = new BehaviorSubject<ReturnDTO[]>([]);
  private productsSubject = new BehaviorSubject<ProductDTO[]>([]);

  public returns$ = this.returnsSubject.asObservable();
  public products$ = this.productsSubject.asObservable();

  private pollSub: Subscription | null = null;
  private readonly POLL_INTERVAL = 5000; // 5 seconds

  constructor(private http: HttpClient, private ngZone: NgZone) {}

  // ── Start polling (call once when app loads or user logs in) ──────────────
  startPolling(): void {
    if (this.pollSub) return; // already polling
    this.fetchAll(); // immediate first load
    this.pollSub = interval(this.POLL_INTERVAL).subscribe(() => {
      this.fetchAll();
    });
  }

  stopPolling(): void {
    this.pollSub?.unsubscribe();
    this.pollSub = null;
  }

  // ── Manual refresh ────────────────────────────────────────────────────────
  refresh(): void {
    this.fetchAll();
  }

  refreshReturns(): void {
    this.fetchReturns();
  }

  refreshProducts(): void {
    this.fetchProducts();
  }

  // ── Getters for current snapshot ──────────────────────────────────────────
  get returns(): ReturnDTO[] { return this.returnsSubject.value; }
  get products(): ProductDTO[] { return this.productsSubject.value; }

  // ── Private fetch methods ─────────────────────────────────────────────────
  private fetchAll(): void {
    this.fetchReturns();
    this.fetchProducts();
  }

  private fetchReturns(): void {
    this.http.get<ReturnDTO[]>('/api/returns').subscribe({
      next: (data) => {
        this.ngZone.run(() => {
          const current = JSON.stringify(this.returnsSubject.value);
          const next = JSON.stringify(data);
          if (current !== next) {
            this.returnsSubject.next(data || []);
          }
        });
      },
      error: (err) => console.error('DataService: error fetching returns', err)
    });
  }

  private fetchProducts(): void {
    this.http.get<ProductDTO[]>('/api/products').subscribe({
      next: (data) => {
        this.ngZone.run(() => {
          const current = JSON.stringify(this.productsSubject.value);
          const next = JSON.stringify(data);
          if (current !== next) {
            this.productsSubject.next(data || []);
          }
        });
      },
      error: (err) => console.error('DataService: error fetching products', err)
    });
  }

  ngOnDestroy(): void {
    this.stopPolling();
  }
}
