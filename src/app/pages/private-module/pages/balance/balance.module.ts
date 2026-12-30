import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { BalancePageRoutingModule } from './balance-routing.module';

import { BalancePage } from './balance.page';
import { ComponentsModule } from 'src/app/components/components.module';
import { NavigationButtonComponent } from 'src/app/components/navigation-button/navigation-button.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    BalancePageRoutingModule,
    ComponentsModule,
    NavigationButtonComponent
  ],
  declarations: [BalancePage]
})
export class BalancePageModule {}
