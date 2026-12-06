import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { OliveTicketsPageRoutingModule } from './olive-tickets-routing.module';

import { OliveTicketsPage } from './olive-tickets.page';
import { ComponentsModule } from 'src/app/components/components.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ReactiveFormsModule,
    OliveTicketsPageRoutingModule,
    ComponentsModule
  ],
  declarations: [OliveTicketsPage]
})
export class OliveTicketsPageModule {}
