
# -*- coding: utf-8 -*-
import json
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from app.dbmodels.models import Player, PlayerGameStat

class PlayerSummary(APIView):
    """Return per-game stats and shot chart for a given player id (playerID)."""

    def get(self, request, playerID):
        player = get_object_or_404(Player, id=int(playerID))
        stats_qs = (
            PlayerGameStat.objects
            .select_related("game", "team", "player")
            .filter(player=player)
            .order_by("game__date")
        )

        games = []
        for stat in stats_qs:
            box = json.loads(stat.box_score_json)
            # Merge canonical fields with the box score dict to keep all metrics
            game_entry = {
                "date": stat.game.date.isoformat(),
                "isStarter": bool(box.get("isStarter", stat.is_starter)),
                "minutes": int(box.get("minutes", stat.minutes)),
            }
            # Include common box score metrics if present
            for k in [
                "points","assists","offensiveRebounds","defensiveRebounds",
                "steals","blocks","turnovers","defensiveFouls","offensiveFouls",
                "freeThrowsMade","freeThrowsAttempted","twoPointersMade","twoPointersAttempted",
                "threePointersMade","threePointersAttempted"
            ]:
                if k in box:
                    game_entry[k] = box[k]

            # Shots
            shots = [{"isMake": s.is_make, "locationX": s.location_x, "locationY": s.location_y}
                     for s in stat.shots.all()]
            game_entry["shots"] = shots
            games.append(game_entry)

        payload = {
            "name": player.name,
            "games": games
        }
        return Response(payload)
