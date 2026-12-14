import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { OliveTicketsPage } from './olive-tickets.page';

const routes: Routes = [
  {
    path: '',
    component: OliveTicketsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OliveTicketsPageRoutingModule {}
