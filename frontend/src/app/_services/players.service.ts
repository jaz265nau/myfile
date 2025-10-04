import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/** Shot as returned by the API */
export interface Shot {
  isMake: boolean;
  locationX: number;   // feet, +X right, -X left (from hoop center)
  locationY: number;   // feet, +Y away from hoop, -Y toward baseline
}

/** Per-game line used by the UI */
export interface GameLine {
  date: string;
  isStarter: boolean;
  minutes: number;
  points: number;
  assists: number;
  offensiveRebounds: number;
  defensiveRebounds: number;
  steals: number;
  blocks: number;
  turnovers: number;
  defensiveFouls: number;
  offensiveFouls: number;
  freeThrowsMade: number;
  freeThrowsAttempted: number;
  twoPointersMade: number;
  twoPointersAttempted: number;
  threePointersMade: number;
  threePointersAttempted: number;
  shots: Shot[];
}

/** Top-level API response */
export interface PlayerSummary {
  name: string;
  games: GameLine[];
}

@Injectable({ providedIn: 'root' })
export class PlayersService {
  /** Use an explicit backend URL to avoid proxy/CORS issues during dev */
  private apiBase = 'http://127.0.0.1:8000';

  constructor(private http: HttpClient) {}

  /** GET /api/v1/playerSummary/{id} */
  getPlayerSummary(id: number): Observable<PlayerSummary> {
    const url = `${this.apiBase}/api/v1/playerSummary/${id}`;
    return this.http.get<PlayerSummary>(url);
  }
}
