
import os
import json
from pathlib import Path

# Configure Django
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "app.settings")
import django
django.setup()

from django.db import transaction
from app.dbmodels.models import Team, Player, Game, PlayerGameStat, ShotAttempt

BASE = Path(__file__).resolve().parents[1] / "raw_data"

def load_json(name):
    return json.loads((BASE / name).read_text())

@transaction.atomic
def load_all():
    teams = {t["id"]: t for t in load_json("teams.json")}
    players = {p["id"]: p for p in load_json("players.json")}
    games = load_json("games.json")

    # Create teams & players first (idempotent)
    for tid, tobj in teams.items():
        Team.objects.update_or_create(id=tid, defaults={"name": tobj["name"]})
    for pid, pobj in players.items():
        Player.objects.update_or_create(id=pid, defaults={"name": pobj["name"]})

    # Load games + stats
    for g in games:
        home_team_id = g["homeTeam"]["id"]
        away_team_id = g["awayTeam"]["id"]
        game, _ = Game.objects.update_or_create(
            id=g["id"],
            defaults={"date": g["date"], "home_team_id": home_team_id, "away_team_id": away_team_id}
        )

        # helper to upsert stats for each side
        def upsert_side(side_key):
            side = g[side_key]
            team_id = side["id"]
            for p in side["players"]:
                # Extract box score fields dynamically
                box_score = {k: v for k, v in p.items() if k not in ("id", "shots")}
                stat, _ = PlayerGameStat.objects.update_or_create(
                    game=game,
                    player_id=p["id"],
                    defaults={
                        "team_id": team_id,
                        "is_starter": bool(p.get("isStarter", False)),
                        "minutes": int(p.get("minutes", 0) or 0),
                        "box_score_json": json.dumps(box_score)
                    }
                )
                # Replace shots idempotently
                ShotAttempt.objects.filter(stat=stat).delete()
                for s in p.get("shots", []):
                    ShotAttempt.objects.create(
                        stat=stat,
                        is_make=bool(s.get("isMake", False)),
                        location_x=float(s.get("locationX", 0.0)),
                        location_y=float(s.get("locationY", 0.0)),
                    )

        upsert_side("homeTeam")
        upsert_side("awayTeam")

    print("Load complete. Games:", Game.objects.count(), "Players:", Player.objects.count(), "Teams:", Team.objects.count())

if __name__ == "__main__":
    load_all()
