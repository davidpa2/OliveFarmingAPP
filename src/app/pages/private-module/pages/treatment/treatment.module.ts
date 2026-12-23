import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { TreatmentPageRoutingModule } from './treatment-routing.module';

import { TreatmentPage } from './treatment.page';
import { ComponentsModule } from 'src/app/components/components.module';
import { NavigationButtonComponent } from 'src/app/components/navigation-button/navigation-button.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ReactiveFormsModule,
    ComponentsModule,
    TreatmentPageRoutingModule,
    NavigationButtonComponent
],
  declarations: [TreatmentPage]
})
export class TreatmentPagePageModule {}
