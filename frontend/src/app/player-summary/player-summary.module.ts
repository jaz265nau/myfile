import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { PlayerSummaryComponent } from './player-summary.component';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  { path: '', component: PlayerSummaryComponent }
];

@NgModule({
  declarations: [PlayerSummaryComponent],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes)
  ],
  exports: [PlayerSummaryComponent]
})
export class PlayerSummaryModule {}
