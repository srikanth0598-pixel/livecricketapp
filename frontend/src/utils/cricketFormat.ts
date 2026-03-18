import type { PublicMatch, PublicScore } from "../types/public";

export const formatMatchDate = (value?: string | null) => {
  if (!value) {
    return "Schedule TBD";
  }

  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
};

export const formatSeriesWindow = (startDate?: string | null, endDate?: string | null) => {
  if (!startDate && !endDate) {
    return "Dates to be announced";
  }

  const formatter = new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
  });

  if (startDate && endDate) {
    return `${formatter.format(new Date(startDate))} - ${formatter.format(new Date(endDate))}`;
  }

  return formatter.format(new Date(startDate || endDate || ""));
};

export const formatOvers = (score?: PublicScore | null) => {
  if (!score) {
    return "0.0";
  }

  return `${score.overs}.${score.balls}`;
};

export const formatScoreline = (match: PublicMatch) => {
  if (!match.score) {
    return match.status === "upcoming" ? "Yet to start" : "Score update pending";
  }

  return `${match.score.battingTeamName || "Batting side"} ${match.score.totalRuns}/${match.score.wickets}`;
};

export const getMatchContextLine = (match: PublicMatch) => {
  if (match.matchNote) {
    return match.matchNote;
  }

  if (match.score?.currentBatsman || match.score?.currentBowler) {
    return `${match.score.currentBatsman || "Batsman"} vs ${match.score.currentBowler || "Bowler"}`;
  }

  if (match.tossWinner) {
    return `Toss: ${match.tossWinner}`;
  }

  return match.venue || "Venue update pending";
};

export const getStatusMeta = (status: string) => {
  switch (status) {
    case "live":
      return { label: "LIVE", background: "#FFE7E7", color: "#B42318", border: "rgba(180,35,24,0.2)" };
    case "completed":
      return { label: "RESULT", background: "#E7F4EA", color: "#0B6B2A", border: "rgba(11,107,42,0.18)" };
    default:
      return { label: "UPCOMING", background: "#FFF7DA", color: "#8C6A00", border: "rgba(140,106,0,0.18)" };
  }
};
