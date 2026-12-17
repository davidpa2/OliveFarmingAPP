import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { OliveTicketsChartsComponent } from './olive-tickets-charts.component';

describe('OliveTicketsChartsComponent', () => {
  let component: OliveTicketsChartsComponent;
  let fixture: ComponentFixture<OliveTicketsChartsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ OliveTicketsChartsComponent ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(OliveTicketsChartsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
