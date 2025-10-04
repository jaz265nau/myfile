import {NgModule} from '@angular/core';
import {Routes, RouterModule} from '@angular/router';

const routes: Routes = [
  { path: '', redirectTo: 'player-summary', pathMatch: 'full' },
  {
    path: 'player-summary',
    loadChildren: () =>
      import('./player-summary/player-summary.module').then(
        (m) => m.PlayerSummaryModule
      ),
    data: { preload: true },
  },
  { path: '**', redirectTo: 'player-summary' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { initialNavigation: 'enabled' })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
