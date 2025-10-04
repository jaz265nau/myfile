import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  ViewEncapsulation,
  ViewChild,
  ElementRef
} from '@angular/core';
import { PlayersService, PlayerSummary, Shot, GameLine } from '../_services/players.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'player-summary-component',
  templateUrl: './player-summary.component.html',
  styleUrls: ['./player-summary.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class PlayerSummaryComponent implements OnInit, OnDestroy, AfterViewInit {
  playerId = 1;

  data?: PlayerSummary;
  loading = false;
  error = '';

  // measured at runtime from the rendered <img>
  courtWidthPx = 0;
  courtHeightPx = 0;

  // feet extents for the half court (x from -25..+25, y from 0..47)
  private readonly COURT_WIDTH_FT = 50;
  private readonly COURT_HEIGHT_FT = 47;

  private sub?: Subscription;

  @ViewChild('courtImg', { static: false })
  courtImgRef!: ElementRef<HTMLImageElement>;

  constructor(private playersService: PlayersService) {}

  ngOnInit(): void {
    // auto-load default player on first paint
    this.load(this.playerId);
  }

  ngAfterViewInit(): void {
    // measure the image once it loads (and again on resize)
    const measure = () => {
      if (this.courtImgRef?.nativeElement) {
        this.courtWidthPx = this.courtImgRef.nativeElement.clientWidth;
        this.courtHeightPx = this.courtImgRef.nativeElement.clientHeight;
      }
    };

    const img = this.courtImgRef?.nativeElement;
    if (img) {
      if (img.complete) measure();
      else img.addEventListener('load', measure);

      window.addEventListener('resize', measure);
    }
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  load(id: number): void {
    this.error = '';
    this.loading = true;
    this.sub?.unsubscribe();
    this.sub = this.playersService.getPlayerSummary(id).subscribe({
      next: (res) => {
        this.data = res;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.error = 'Failed to load player summary';
        this.loading = false;
      }
    });
  }

  // ---- derived + mapping helpers ----

  allShots(): Shot[] {
    if (!this.data?.games?.length) return [];
    // Avoid Array.prototype.flatMap (not available under TS target ES2015)
    return this.data.games.reduce((acc: Shot[], g: GameLine) => {
      if (g.shots && g.shots.length) acc.push(...g.shots);
      return acc;
    }, []);
  }

  // map feet -> pixel; origin is basket center (0,0) at bottom; x: -25..+25; y: 0..47 upward
  mapShotX(s: Shot): number {
    if (!this.courtWidthPx) return 0;
    const pxPerFootX = this.courtWidthPx / this.COURT_WIDTH_FT;
    return (s.locationX + this.COURT_WIDTH_FT / 2) * pxPerFootX;
  }

  mapShotY(s: Shot): number {
    if (!this.courtHeightPx) return 0;
    const pxPerFootY = this.courtHeightPx / this.COURT_HEIGHT_FT;
    // invert Y so 0 (hoop) sits near the bottom of the image
    return (this.COURT_HEIGHT_FT - s.locationY) * pxPerFootY;
  }
}
