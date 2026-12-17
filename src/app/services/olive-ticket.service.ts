import { inject, Injectable } from '@angular/core';
import { CoreProvider } from './core';
import { HttpClient } from '@angular/common/http';
import { ApiConfiguration } from './api/api-configuration';
import { EditOliveTicketDto, OliveTicket, OliveTicketCreateDto, SeasonKilogramsDto, SeasonSummaryDto } from './api/models';
import { deleteOliveTicket$Json, DeleteOliveTicket$Json$Params, editOliveTicket$Json, newOliveTicket$Json, oliveTicketFindBySeason$Json, OliveTicketFindBySeason$Json$Params, oliveTicketSeasonsSummary$Json, OliveTicketSeasonsSummary$Json$Params, seasonKilograms$Json, SeasonKilograms$Json$Params } from './api/functions';

@Injectable({
  providedIn: 'root'
})
export class OliveTicketService {
  private core!: CoreProvider;

  private http = inject(HttpClient);
  private apiConfig = inject(ApiConfiguration);

  constructor() { }

  public init = (core: CoreProvider) => {
    this.core = core;
    this.initChecks();
  };

  private initChecks() {

  }

  public saveOliveTicket(
    data: OliveTicketCreateDto,
    cbSuccess: Function,
    cbErr: Function
  ) {

    const handleErr = (err: any) => {
      if (cbErr) {
        cbErr(err);
      } else {
        this.core.errorToast();
        console.error('Error in login request', err);
      }
    };

    newOliveTicket$Json(this.http, this.apiConfig.rootUrl, { body: data }).subscribe({
      next: res => {
        if (res) {
          if (cbSuccess) cbSuccess();
        }
      },
      error: (err: any) => {
        handleErr(err);
      }
    })
  }

  public editOliveTicket(
    data: EditOliveTicketDto,
    cbSuccess: Function,
    cbErr: Function
  ) {

    const handleErr = (err: any) => {
      if (cbErr) {
        cbErr(err);
      } else {
        this.core.errorToast();
        console.error('Error in login request', err);
      }
    };

    editOliveTicket$Json(this.http, this.apiConfig.rootUrl, { body: data }).subscribe({
      next: res => {
        if (res) {
          if (cbSuccess) cbSuccess();
        }
      },
      error: (err: any) => {
        handleErr(err);
      }
    })
  }

  public deleteOliveTicket(
    data: DeleteOliveTicket$Json$Params,
    cbSuccess: Function,
    cbErr: Function
  ) {

    const handleErr = (err: any) => {
      if (cbErr) {
        cbErr(err);
      } else {
        this.core.errorToast();
        console.error('Error in deleteOliveTicket request', err);
      }
    };

    deleteOliveTicket$Json(this.http, this.apiConfig.rootUrl, data).subscribe({
      next: res => {
        if (res) {
          if (cbSuccess) cbSuccess();
        }
      },
      error: (err: any) => {
        handleErr(err);
      }
    })
  }

  public findBySeason(
    data: OliveTicketFindBySeason$Json$Params,
    cbSuccess: (oliveTickets: OliveTicket[]) => void,
    cbErr: Function
  ) {

    const handleErr = (err: any) => {
      if (cbErr) {
        cbErr(err);
      } else {
        this.core.errorToast();
        console.error('Error in FindBySeason request', err);
      }
    };

    oliveTicketFindBySeason$Json(this.http, this.apiConfig.rootUrl, data).subscribe({
      next: res => {
        if (res) {
          if (cbSuccess) cbSuccess(res.body);
        }
      },
      error: (err: any) => {
        handleErr(err);
      }
    })
  }

  public seasonKilograms(
    data: SeasonKilograms$Json$Params,
    cbSuccess: (oliveTickets: SeasonKilogramsDto) => void,
    cbErr: Function
  ) {

    const handleErr = (err: any) => {
      if (cbErr) {
        cbErr(err);
      } else {
        this.core.errorToast();
        console.error('Error in FindBySeason request', err);
      }
    };

    seasonKilograms$Json(this.http, this.apiConfig.rootUrl, data).subscribe({
      next: res => {
        if (res) {
          if (cbSuccess) cbSuccess(res.body);
        }
      },
      error: err => {
        handleErr(err);
      }
    })
  }

  public seasonsSummary(
    data: OliveTicketSeasonsSummary$Json$Params,
    cbSuccess: (oliveTickets: SeasonSummaryDto[]) => void,
    cbErr: Function
  ) {

    const handleErr = (err: any) => {
      if (cbErr) {
        cbErr(err);
      } else {
        this.core.errorToast();
        console.error('Error in FindBySeason request', err);
      }
    };

    oliveTicketSeasonsSummary$Json(this.http, this.apiConfig.rootUrl, data).subscribe({
      next: res => {
        if (res) {
          if (cbSuccess) cbSuccess(res.body);
        }
      },
      error: err => {
        handleErr(err);
      }
    })
  }
}
