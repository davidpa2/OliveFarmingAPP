import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RainRoutingModule } from './rain-routing.module';
import { RainPage } from './rain.page';
import { IonicModule } from '@ionic/angular';
import { ComponentsModule } from 'src/app/components/components.module';
import { FormsModule } from '@angular/forms';
import { NavigationButtonComponent } from 'src/app/components/navigation-button/navigation-button.component';
import { RainChartsComponent } from 'src/app/components/rain-charts/rain-charts.component';



@NgModule({
  declarations: [RainPage],
  imports: [
    CommonModule,
    IonicModule,
    RainRoutingModule,
    ComponentsModule,
    FormsModule,
    NavigationButtonComponent,
    RainChartsComponent
]
})
export class RainModule { }
