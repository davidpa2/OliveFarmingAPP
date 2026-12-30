import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthServiceGuard } from 'src/app/services/auth/auth.service.guard';

const routes: Routes = [
  {
    path: 'dashboard', loadChildren: () => import('./pages/dashboard/dashboard.module').then(m => m.DashboardModule), canActivate: [AuthServiceGuard]
  },
  {
    path: 'rain', loadChildren: () => import('./pages/rain/rain.module').then(m => m.RainModule), canActivate: [AuthServiceGuard]
  },
  {
    path: 'treatment',
    loadChildren: () => import('./pages/treatment/treatment.module').then( m => m.TreatmentPagePageModule), canActivate: [AuthServiceGuard]
  },
  {
    path: 'profile',
    loadChildren: () => import('./pages/profile/profile.module').then( m => m.ProfilePageModule), canActivate: [AuthServiceGuard]
  },
  {
    path: 'olive-tickets',
    loadChildren: () => import('./pages/olive-tickets/olive-tickets.module').then( m => m.OliveTicketsPageModule), canActivate: [AuthServiceGuard]
  },
  {
    path: 'balance',
    loadChildren: () => import('./pages/balance/balance.module').then( m => m.BalancePageModule), canActivate: [AuthServiceGuard]
  }




]
@NgModule({
  imports: [RouterModule.forChild(routes)]
})
export class PrivateRoutingModule { }
