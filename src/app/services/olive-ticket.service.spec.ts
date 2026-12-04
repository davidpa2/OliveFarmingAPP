import { TestBed } from '@angular/core/testing';

import { OliveTicketService } from './olive-ticket.service';

describe('OliveTicketService', () => {
  let service: OliveTicketService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(OliveTicketService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
