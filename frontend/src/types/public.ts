export interface PublicTeam {
  _id: string;
  teamName: string;
  village: string;
  captain: string;
  playerCount?: number;
}

export interface PublicTournament {
  _id: string;
  name: string;
  location: string;
  organizer: string;
  startDate: string | null;
  endDate: string | null;
  teamCount: number;
  matchCount: number;
}

export interface PublicBall {
  _id: string;
  over: number;
  ball: number;
  runs: number;
  extras: number;
  wicket: boolean;
  batsmanName: string;
  bowlerName: string;
  label: string;
}

export interface PublicScore {
  battingTeamId: string | null;
  battingTeamName: string;
  totalRuns: number;
  wickets: number;
  overs: number;
  balls: number;
  currentBatsman: string;
  currentBowler: string;
}

export interface PublicMatch {
  _id: string;
  status: string;
  oversLimit: number;
  scheduledAt: string | null;
  venue: string;
  matchNote: string;
  createdAt: string;
  updatedAt: string;
  tournament: {
    _id: string;
    name: string;
    location: string;
    organizer: string;
    startDate: string | null;
    endDate: string | null;
  } | null;
  teams: {
    teamA: PublicTeam | null;
    teamB: PublicTeam | null;
  };
  tossWinner: string;
  battingTeam: string;
  bowlingTeam: string;
  score: PublicScore | null;
  recentBalls: PublicBall[];
}

export interface PublicOverview {
  stats: {
    totalMatches: number;
    liveMatches: number;
    upcomingMatches: number;
    tournaments: number;
    teams: number;
    players: number;
  };
  featuredMatch: PublicMatch | null;
  liveMatches: PublicMatch[];
  upcomingMatches: PublicMatch[];
  recentResults: PublicMatch[];
  tournaments: PublicTournament[];
  teams: PublicTeam[];
}
