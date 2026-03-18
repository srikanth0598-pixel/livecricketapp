import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  Chip,
  Grid,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import BoltIcon from "@mui/icons-material/Bolt";
import SportsCricketIcon from "@mui/icons-material/SportsCricket";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import GroupsIcon from "@mui/icons-material/Groups";
import { useNavigate } from "react-router-dom";
import MatchSummaryCard from "../components/MatchSummaryCard";
import { useSocket } from "../context/SocketContext";
import { fetchPublicOverview } from "../services/publicApi";
import type { PublicOverview } from "../types/public";
import { formatSeriesWindow } from "../utils/cricketFormat";

const heroStats = (overview: PublicOverview | null) => [
  {
    label: "Live Matches",
    value: overview?.stats.liveMatches ?? 0,
    icon: <BoltIcon />,
  },
  {
    label: "Active Series",
    value: overview?.stats.tournaments ?? 0,
    icon: <EmojiEventsIcon />,
  },
  {
    label: "Teams Covered",
    value: overview?.stats.teams ?? 0,
    icon: <GroupsIcon />,
  },
  {
    label: "Matches Tracked",
    value: overview?.stats.totalMatches ?? 0,
    icon: <SportsCricketIcon />,
  },
];

export default function Home() {
  const navigate = useNavigate();
  const { socket } = useSocket();
  const [overview, setOverview] = useState<PublicOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOverview = async () => {
      try {
        setOverview(await fetchPublicOverview());
      } finally {
        setLoading(false);
      }
    };

    loadOverview();
  }, []);

  useEffect(() => {
    if (!socket) {
      return;
    }

    const refreshOverview = async () => {
      setOverview(await fetchPublicOverview());
    };

    socket.on("scorecardUpdate", refreshOverview);
    socket.on("ballUpdate", refreshOverview);

    return () => {
      socket.off("scorecardUpdate", refreshOverview);
      socket.off("ballUpdate", refreshOverview);
    };
  }, [socket]);

  const featuredMatch = overview?.featuredMatch;

  return (
    <Stack spacing={4}>
      <Grid container spacing={3} alignItems="stretch">
        <Grid size={{ xs: 12, lg: 7 }}>
          <Box
            sx={{
              p: { xs: 3, md: 5 },
              borderRadius: 8,
              minHeight: "100%",
              color: "white",
              background:
                "radial-gradient(circle at top right, rgba(255, 179, 0, 0.25), transparent 26%), linear-gradient(145deg, #0B2E13 0%, #163F27 58%, #071F12 100%)",
            }}
          >
            <Chip
              label="CRICKET COVERAGE"
              sx={{
                mb: 2,
                bgcolor: "rgba(255,255,255,0.12)",
                color: "white",
                fontWeight: 800,
                letterSpacing: 0.5,
              }}
            />
            <Typography variant="h2" sx={{ fontSize: { xs: "2.6rem", md: "4.25rem" }, lineHeight: 0.95 }}>
              Follow every over like a live match center.
            </Typography>
            <Typography variant="body1" sx={{ mt: 2, maxWidth: 620, opacity: 0.88 }}>
              Built for local leagues and tournament operators, with live scoring, fixtures, and coverage that feels like a modern cricket app.
            </Typography>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 3.5 }}>
              <Button variant="contained" color="secondary" onClick={() => navigate("/live")}>
                Watch Live Scores
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate("/fixtures")}
                sx={{ color: "white", borderColor: "rgba(255,255,255,0.28)" }}
              >
                Browse Fixtures
              </Button>
            </Stack>

            <Grid container spacing={1.5} sx={{ mt: 3.5 }}>
              {heroStats(overview).map((item) => (
                <Grid size={{ xs: 6, sm: 3 }} key={item.label}>
                  <Card sx={{ p: 2, borderRadius: 4, bgcolor: "rgba(255,255,255,0.08)", color: "white", boxShadow: "none" }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      {item.icon}
                      <Typography variant="body2">{item.label}</Typography>
                    </Stack>
                    <Typography variant="h4" sx={{ mt: 1.25 }}>
                      {loading ? "..." : item.value}
                    </Typography>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          {loading ? (
            <Skeleton variant="rounded" height={420} sx={{ borderRadius: 8 }} />
          ) : featuredMatch ? (
            <MatchSummaryCard match={featuredMatch} highlight />
          ) : (
            <Card sx={{ p: 4, borderRadius: 8 }}>
              <Typography variant="h5">No featured match yet</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Add matches from the admin portal and the public homepage will start highlighting them automatically.
              </Typography>
            </Card>
          )}
        </Grid>
      </Grid>

      <Box>
        <Typography variant="h5" sx={{ mb: 2 }}>
          Live now
        </Typography>
        <Grid container spacing={2.5}>
          {loading
            ? Array.from({ length: 3 }).map((_, index) => (
            <Grid size={{ xs: 12, md: 4 }} key={index}>
              <Skeleton variant="rounded" height={300} sx={{ borderRadius: 5 }} />
            </Grid>
              ))
            : (overview?.liveMatches.slice(0, 3) || []).map((match) => (
            <Grid size={{ xs: 12, md: 4 }} key={match._id}>
              <MatchSummaryCard match={match} />
            </Grid>
              ))}
          {!loading && (overview?.liveMatches.length || 0) === 0 && (
            <Box sx={{ px: 1, py: 3 }}>
              <Typography variant="body1" fontWeight={700}>
                No live matches at the moment
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Fixtures and recent results are still available below.
              </Typography>
            </Box>
          )}
        </Grid>
      </Box>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Typography variant="h5" sx={{ mb: 2 }}>
            Upcoming fixtures
          </Typography>
          <Grid container spacing={2.5}>
            {loading
              ? Array.from({ length: 2 }).map((_, index) => (
              <Grid size={{ xs: 12 }} key={index}>
                <Skeleton variant="rounded" height={260} sx={{ borderRadius: 5 }} />
              </Grid>
                ))
              : (overview?.upcomingMatches.slice(0, 2) || []).map((match) => (
              <Grid size={{ xs: 12 }} key={match._id}>
                <MatchSummaryCard match={match} />
              </Grid>
                ))}
          </Grid>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <Typography variant="h5" sx={{ mb: 2 }}>
            Series spotlight
          </Typography>
          <Grid container spacing={2}>
            {loading
              ? Array.from({ length: 3 }).map((_, index) => (
              <Grid size={{ xs: 12 }} key={index}>
                <Skeleton variant="rounded" height={130} sx={{ borderRadius: 5 }} />
              </Grid>
                ))
              : (overview?.tournaments.slice(0, 3) || []).map((tournament) => (
              <Grid size={{ xs: 12 }} key={tournament._id}>
                <Card sx={{ p: 2.25, borderRadius: 5 }}>
                  <Typography variant="h6">{tournament.name}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {tournament.location} - {formatSeriesWindow(tournament.startDate, tournament.endDate)}
                  </Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 1.75 }} flexWrap="wrap" useFlexGap>
                    <Chip label={`${tournament.teamCount} teams`} />
                    <Chip label={`${tournament.matchCount} matches`} />
                    <Chip label={tournament.organizer || "Organizer TBD"} />
                  </Stack>
                </Card>
              </Grid>
                ))}
          </Grid>
        </Grid>
      </Grid>
    </Stack>
  );
}
