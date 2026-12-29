import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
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

  public init = (core: CoreProvider) => {
    this.core = core;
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
      next: (res) => cbSuccess(res.body),
      error: (err) => cbErr ? cbErr(err) : this.core.errorToast(undefined, err)
    });
  }

  public edit(
    body: EditFinancialRecordDto,
    cbSuccess: (res: FinancialRecord) => void,
    cbErr?: (err: any) => void
  ) {
    editFinancialRecord$Json(this.http, this.apiConfig.rootUrl, { body }).subscribe({
      next: (res) => cbSuccess(res.body),
      error: (err) => cbErr ? cbErr(err) : this.core.errorToast(undefined, err)
    });
  }

  public delete(
    params: { id: number },
    cbSuccess: () => void,
    cbErr?: (err: any) => void
  ) {
    deleteFinancialRecord(this.http, this.apiConfig.rootUrl, params).subscribe({
      next: () => cbSuccess(),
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
}