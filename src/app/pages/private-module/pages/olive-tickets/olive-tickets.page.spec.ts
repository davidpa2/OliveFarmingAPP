import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OliveTicketsPage } from './olive-tickets.page';

describe('OliveTicketsPage', () => {
  let component: OliveTicketsPage;
  let fixture: ComponentFixture<OliveTicketsPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(OliveTicketsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
