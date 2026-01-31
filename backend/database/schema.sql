-- Cricket Tournament Management Database Schema

-- Users table for league administrators
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Leagues table
CREATE TABLE leagues (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- League members table
CREATE TABLE league_members (
    id SERIAL PRIMARY KEY,
    league_id INTEGER REFERENCES leagues(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(league_id, user_id)
);

-- Tournaments table
CREATE TABLE tournaments (
    id SERIAL PRIMARY KEY,
    league_id INTEGER REFERENCES leagues(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    tournament_type VARCHAR(50) DEFAULT 'knockout' CHECK (tournament_type IN ('knockout', 'league', 'knockout_league')),
    start_date DATE,
    end_date DATE,
    max_overs INTEGER DEFAULT 20,
    status VARCHAR(50) DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'ongoing', 'completed', 'cancelled')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Teams table
CREATE TABLE teams (
    id SERIAL PRIMARY KEY,
    league_id INTEGER REFERENCES leagues(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    short_name VARCHAR(50),
    logo_url VARCHAR(500),
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tournament teams table
CREATE TABLE tournament_teams (
    id SERIAL PRIMARY KEY,
    tournament_id INTEGER REFERENCES tournaments(id) ON DELETE CASCADE,
    team_id INTEGER REFERENCES teams(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tournament_id, team_id)
);

-- Players table
CREATE TABLE players (
    id SERIAL PRIMARY KEY,
    team_id INTEGER REFERENCES teams(id) ON DELETE CASCADE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100),
    email VARCHAR(255),
    phone VARCHAR(20),
    date_of_birth DATE,
    player_role VARCHAR(50) DEFAULT 'batsman' CHECK (player_role IN ('batsman', 'bowler', 'all_rounder', 'wicket_keeper')),
    jersey_number INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Umpires table
CREATE TABLE umpires (
    id SERIAL PRIMARY KEY,
    league_id INTEGER REFERENCES leagues(id) ON DELETE CASCADE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100),
    email VARCHAR(255),
    phone VARCHAR(20),
    certification_level VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Venues table
CREATE TABLE venues (
    id SERIAL PRIMARY KEY,
    league_id INTEGER REFERENCES leagues(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    address TEXT,
    city VARCHAR(100),
    country VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Matches table
CREATE TABLE matches (
    id SERIAL PRIMARY KEY,
    tournament_id INTEGER REFERENCES tournaments(id) ON DELETE CASCADE,
    team1_id INTEGER REFERENCES teams(id) ON DELETE CASCADE,
    team2_id INTEGER REFERENCES teams(id) ON DELETE CASCADE,
    venue_id INTEGER REFERENCES venues(id) ON DELETE SET NULL,
    umpire1_id INTEGER REFERENCES umpires(id) ON DELETE SET NULL,
    umpire2_id INTEGER REFERENCES umpires(id) ON DELETE SET NULL,
    match_date TIMESTAMP NOT NULL,
    match_number INTEGER,
    overs_per_innings INTEGER DEFAULT 20,
    toss_winner INTEGER REFERENCES teams(id) ON DELETE SET NULL,
    toss_decision VARCHAR(20) CHECK (toss_decision IN ('bat', 'bowl')),
    status VARCHAR(50) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'live', 'completed', 'abandoned', 'no_result')),
    winner_id INTEGER REFERENCES teams(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK(team1_id != team2_id)
);

-- Innings table
CREATE TABLE innings (
    id SERIAL PRIMARY KEY,
    match_id INTEGER REFERENCES matches(id) ON DELETE CASCADE,
    batting_team_id INTEGER REFERENCES teams(id) ON DELETE CASCADE,
    bowling_team_id INTEGER REFERENCES teams(id) ON DELETE CASCADE,
    innings_number INTEGER NOT NULL CHECK (innings_number IN (1, 2, 3, 4)),
    runs_scored INTEGER DEFAULT 0,
    wickets_lost INTEGER DEFAULT 0,
    overs_bowled DECIMAL(5,1) DEFAULT 0.0,
    status VARCHAR(50) DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Batting scores table
CREATE TABLE batting_scores (
    id SERIAL PRIMARY KEY,
    innings_id INTEGER REFERENCES innings(id) ON DELETE CASCADE,
    player_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
    batting_order INTEGER NOT NULL,
    runs_scored INTEGER DEFAULT 0,
    balls_faced INTEGER DEFAULT 0,
    fours INTEGER DEFAULT 0,
    sixes INTEGER DEFAULT 0,
    strike_rate DECIMAL(8,2),
    how_out VARCHAR(100),
    bowler_id INTEGER REFERENCES players(id) ON DELETE SET NULL,
    fielder_id INTEGER REFERENCES players(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bowling figures table
CREATE TABLE bowling_figures (
    id SERIAL PRIMARY KEY,
    innings_id INTEGER REFERENCES innings(id) ON DELETE CASCADE,
    bowler_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
    overs_bowled DECIMAL(5,1) DEFAULT 0.0,
    runs_conceded INTEGER DEFAULT 0,
    wickets_taken INTEGER DEFAULT 0,
    maidens INTEGER DEFAULT 0,
    economy_rate DECIMAL(5,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Ball-by-ball events table
CREATE TABLE ball_events (
    id SERIAL PRIMARY KEY,
    innings_id INTEGER REFERENCES innings(id) ON DELETE CASCADE,
    over_number INTEGER NOT NULL,
    ball_number INTEGER NOT NULL,
    striker_id INTEGER REFERENCES players(id) ON DELETE SET NULL,
    non_striker_id INTEGER REFERENCES players(id) ON DELETE SET NULL,
    bowler_id INTEGER REFERENCES players(id) ON DELETE SET NULL,
    runs_scored INTEGER DEFAULT 0,
    extras_type VARCHAR(50),
    extras_runs INTEGER DEFAULT 0,
    wicket_type VARCHAR(50),
    wicket_fielder_id INTEGER REFERENCES players(id) ON DELETE SET NULL,
    is_wicket BOOLEAN DEFAULT FALSE,
    is_no_ball BOOLEAN DEFAULT FALSE,
    is_wide BOOLEAN DEFAULT FALSE,
    is_leg_bye BOOLEAN DEFAULT FALSE,
    is_bye BOOLEAN DEFAULT FALSE,
    commentary TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(innings_id, over_number, ball_number)
);

-- Player statistics table (aggregated)
CREATE TABLE player_statistics (
    id SERIAL PRIMARY KEY,
    player_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
    tournament_id INTEGER REFERENCES tournaments(id) ON DELETE CASCADE,
    matches_played INTEGER DEFAULT 0,
    total_runs INTEGER DEFAULT 0,
    total_balls INTEGER DEFAULT 0,
    highest_score INTEGER DEFAULT 0,
    centuries INTEGER DEFAULT 0,
    half_centuries INTEGER DEFAULT 0,
    total_wickets INTEGER DEFAULT 0,
    total_overs_bowled DECIMAL(6,1) DEFAULT 0.0,
    best_bowling VARCHAR(20),
    batting_average DECIMAL(8,2),
    bowling_average DECIMAL(8,2),
    strike_rate DECIMAL(8,2),
    economy_rate DECIMAL(5,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(player_id, tournament_id)
);

-- Team statistics table
CREATE TABLE team_statistics (
    id SERIAL PRIMARY KEY,
    team_id INTEGER REFERENCES teams(id) ON DELETE CASCADE,
    tournament_id INTEGER REFERENCES tournaments(id) ON DELETE CASCADE,
    matches_played INTEGER DEFAULT 0,
    matches_won INTEGER DEFAULT 0,
    matches_lost INTEGER DEFAULT 0,
    matches_tied INTEGER DEFAULT 0,
    matches_no_result INTEGER DEFAULT 0,
    net_run_rate DECIMAL(6,3),
    points INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(team_id, tournament_id)
);

-- Create indexes for performance
CREATE INDEX idx_leagues_owner_id ON leagues(owner_id);
CREATE INDEX idx_tournaments_league_id ON tournaments(league_id);
CREATE INDEX idx_teams_league_id ON teams(league_id);
CREATE INDEX idx_players_team_id ON players(team_id);
CREATE INDEX idx_matches_tournament_id ON matches(tournament_id);
CREATE INDEX idx_matches_team1_id ON matches(team1_id);
CREATE INDEX idx_matches_team2_id ON matches(team2_id);
CREATE INDEX idx_innings_match_id ON innings(match_id);
CREATE INDEX idx_batting_scores_innings_id ON batting_scores(innings_id);
CREATE INDEX idx_bowling_figures_innings_id ON bowling_figures(innings_id);
CREATE INDEX idx_ball_events_innings_id ON ball_events(innings_id);
CREATE INDEX idx_player_statistics_player_id ON player_statistics(player_id);
CREATE INDEX idx_player_statistics_tournament_id ON player_statistics(tournament_id);