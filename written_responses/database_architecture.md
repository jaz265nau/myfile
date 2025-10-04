# Database Architecture (<=250 words)

We use a normalized relational model:

- **Team(id, name)**
- **Player(id, name)**
- **Game(id, date, home_team_id → Team, away_team_id → Team)**
- **PlayerGameStat(game_id → Game, team_id → Team, player_id → Player, is_starter, minutes, box_score_json)**
- **ShotAttempt(id, stat_id → PlayerGameStat, is_make, location_x, location_y)**

`PlayerGameStat` is the associative entity (many-to-many between Player and Game) that captures the per‑game box score.
Because the raw data includes a rich and evolving set of statistics, we store the full box score in `box_score_json` to preserve
all fields while still normalizing core relationships. Shot coordinates are modeled separately in `ShotAttempt` for spatial queries
and efficient retrieval. Natural keys from the dataset (`id` values for players/teams/games) are used as the primary keys for
stable, idempotent loading. Uniqueness constraints on `(game, player)` prevent duplicate per‑game rows. This schema supports
common queries (e.g., per‑player timelines, per‑game summaries) and can be extended with materialized metrics or views as needed.