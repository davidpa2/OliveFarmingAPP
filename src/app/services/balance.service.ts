import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { ApiConfiguration } from './api/api-configuration';
import { CoreProvider } from './core';
import { BalanceSeasonSummaryDto, CreateFinancialRecordDto, EditFinancialRecordDto, FinancialRecord } from './api/models';
import { balanceSeasonsSummary$Json, createFinancialRecord$Json, deleteFinancialRecord, editFinancialRecord$Json, findBalanceBySeason$Json } from './api/functions';

@Injectable({
  providedIn: 'root'
})
export class BalanceService {
  private core!: CoreProvider;
  private http = inject(HttpClient);
  private apiConfig = inject(ApiConfiguration);

  public currentIncome = signal<number>(0);
  public currentExpense = signal<number>(0);
  public currentNet = signal<number>(0);

  public init = (core: CoreProvider) => {
    this.core = core;

    if (this.core.isLoggedIn) {
      this.refreshDashboardSummary();
    }
  };

  public findBySeason(
    params: { seasonName: string },
    cbSuccess: (res: FinancialRecord[]) => void,
    cbErr?: (err: any) => void
  ) {
    findBalanceBySeason$Json(this.http, this.apiConfig.rootUrl, params).subscribe({
      next: (res) => cbSuccess(res.body || []),
      error: (err) => cbErr ? cbErr(err) : this.core.errorToast(undefined, err)
    });
  }

  public create(
    body: CreateFinancialRecordDto,
    cbSuccess: (res: FinancialRecord) => void,
    cbErr?: (err: any) => void
  ) {
    createFinancialRecord$Json(this.http, this.apiConfig.rootUrl, { body }).subscribe({
      next: (res) => {
        this.refreshDashboardSummary();
        cbSuccess(res.body);
      },
      error: (err) => cbErr ? cbErr(err) : this.core.errorToast(undefined, err)
    });
  }

  public edit(
    body: EditFinancialRecordDto,
    cbSuccess: (res: FinancialRecord) => void,
    cbErr?: (err: any) => void
  ) {
    editFinancialRecord$Json(this.http, this.apiConfig.rootUrl, { body }).subscribe({
      next: (res) => {
        this.refreshDashboardSummary();
        cbSuccess(res.body);
      },
      error: (err) => cbErr ? cbErr(err) : this.core.errorToast(undefined, err)
    });
  }

  public delete(
    params: { id: number },
    cbSuccess: () => void,
    cbErr?: (err: any) => void
  ) {
    deleteFinancialRecord(this.http, this.apiConfig.rootUrl, params).subscribe({
      next: () => {
        this.refreshDashboardSummary();
        cbSuccess();
      },
      error: (err) => cbErr ? cbErr(err) : this.core.errorToast(undefined, err)
    });
  }

  public seasonsSummary(
    cbSuccess: (res: BalanceSeasonSummaryDto[]) => void,
    cbErr?: (err: any) => void
  ) {
    balanceSeasonsSummary$Json(this.http, this.apiConfig.rootUrl).subscribe({
      next: (res) => cbSuccess(res.body || []),
      error: (err) => cbErr ? cbErr(err) : console.error(err)
    });
  }

  public refreshDashboardSummary() {
    this.seasonsSummary((summary) => {
      if (!this.core.season.currentSeason) {
        this.core.season.setCurrentSeason();
      }
      const current = summary.find(s => s.seasonName === this.core.season.currentSeason);
      this.currentIncome.set(current?.totalIncome || 0);
      this.currentExpense.set(current?.totalExpense || 0);
      this.currentNet.set(current?.netBalance || 0);
    });
  }
}