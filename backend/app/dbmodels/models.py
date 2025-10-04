
# -*- coding: utf-8 -*-
from django.db import models

class Team(models.Model):
    id = models.IntegerField(primary_key=True)
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name

class Player(models.Model):
    id = models.IntegerField(primary_key=True)
    name = models.CharField(max_length=120, unique=True)

    def __str__(self):
        return self.name

class Game(models.Model):
    id = models.IntegerField(primary_key=True)
    date = models.DateField()
    home_team = models.ForeignKey(Team, related_name='home_games', on_delete=models.CASCADE)
    away_team = models.ForeignKey(Team, related_name='away_games', on_delete=models.CASCADE)

    class Meta:
        unique_together = ('date', 'home_team', 'away_team')

    def __str__(self):
        return f"{self.date} {self.home_team} vs {self.away_team}"

class PlayerGameStat(models.Model):
    game = models.ForeignKey(Game, related_name='player_stats', on_delete=models.CASCADE)
    team = models.ForeignKey(Team, related_name='player_stats', on_delete=models.CASCADE)
    player = models.ForeignKey(Player, related_name='game_stats', on_delete=models.CASCADE)

    is_starter = models.BooleanField(default=False)
    minutes = models.PositiveIntegerField(default=0)

    # Store full box score payload as JSON text to preserve all provided fields
    box_score_json = models.TextField()

    class Meta:
        unique_together = ('game', 'player')

    def __str__(self):
        return f"{self.player} @ {self.game} "

class ShotAttempt(models.Model):
    stat = models.ForeignKey(PlayerGameStat, related_name='shots', on_delete=models.CASCADE)
    is_make = models.BooleanField(default=False)
    location_x = models.FloatField()
    location_y = models.FloatField()

    def __str__(self):
        return f"{'Make' if self.is_make else 'Miss'} ({self.location_x}, {self.location_y})"
