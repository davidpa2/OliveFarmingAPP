import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardRoutingModule } from './dashboard-routing.module';
import { ComponentsModule } from 'src/app/components/components.module';
import { IonicModule } from '@ionic/angular';
import { DashboardPage } from './dashboard.page';
import { NavigationButtonComponent } from 'src/app/components/navigation-button/navigation-button.component';



@NgModule({
  declarations: [DashboardPage],
  imports: [
    CommonModule,
    IonicModule,
    DashboardRoutingModule,
    ComponentsModule,
    NavigationButtonComponent
]
})
export class DashboardModule { }
