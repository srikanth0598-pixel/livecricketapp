import { useEffect, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Grid,
  Skeleton,
  Typography,
} from "@mui/material";
import GroupsIcon from "@mui/icons-material/Groups";
import PersonIcon from "@mui/icons-material/Person";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import SportsCricketIcon from "@mui/icons-material/SportsCricket";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import { useSocket } from "../context/SocketContext";
import MatchSummaryCard from "../components/MatchSummaryCard";
import { fetchPublicOverview } from "../services/publicApi";
import type { PublicOverview } from "../types/public";

const statCards = (overview: PublicOverview | null) => [
  { title: "Teams", value: overview?.stats.teams ?? 0, icon: <GroupsIcon />, color: "#1B5E20", bg: "#E8F5E9" },
  { title: "Players", value: overview?.stats.players ?? 0, icon: <PersonIcon />, color: "#E65100", bg: "#FFF3E0" },
  { title: "Tournaments", value: overview?.stats.tournaments ?? 0, icon: <EmojiEventsIcon />, color: "#8C6A00", bg: "#FFF8E1" },
  { title: "Matches", value: overview?.stats.totalMatches ?? 0, icon: <SportsCricketIcon />, color: "#1565C0", bg: "#E3F2FD" },
  { title: "Live", value: overview?.stats.liveMatches ?? 0, icon: <FiberManualRecordIcon />, color: "#C62828", bg: "#FFEBEE" },
  { title: "Upcoming", value: overview?.stats.upcomingMatches ?? 0, icon: <EventAvailableIcon />, color: "#6D4C41", bg: "#EFEBE9" },
];

export default function Dashboard() {
  const { socket } = useSocket();
  const [overview, setOverview] = useState<PublicOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOverview = async () => {
      try {
        setOverview(await fetchPublicOverview());
      } catch {
        setOverview(null);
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

  const liveMatches = overview?.liveMatches ?? [];
  const upcomingMatches = overview?.upcomingMatches ?? [];

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4">Admin Matchroom</Typography>
        <Typography variant="body2" color="text.secondary">
          Operate the public cricket app from one place, with live score visibility and tournament coverage.
        </Typography>
      </Box>

      <Grid container spacing={2.5}>
        {statCards(overview).map((stat) => (
          <Grid size={{ xs: 6, sm: 4, md: 2 }} key={stat.title}>
            {loading ? (
              <Skeleton variant="rounded" height={120} sx={{ borderRadius: 4 }} />
            ) : (
              <Card sx={{ height: "100%" }}>
                <CardContent sx={{ textAlign: "center", py: 2.5, px: 1.5 }}>
                  <Box
                    sx={{
                      bgcolor: stat.bg,
                      borderRadius: 2,
                      width: 44,
                      height: 44,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      mx: "auto",
                      mb: 1,
                      color: stat.color,
                    }}
                  >
                    {stat.icon}
                  </Box>
                  <Typography variant="h5" fontWeight={700}>
                    {stat.value}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {stat.title}
                  </Typography>
                </CardContent>
              </Card>
            )}
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
        <Grid size={{ xs: 12, xl: 8 }}>
          <Card sx={{ p: { xs: 2, md: 3 } }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Live control room
            </Typography>
            <Grid container spacing={2}>
              {loading
                ? Array.from({ length: 2 }).map((_, index) => (
                <Grid size={{ xs: 12, md: 6 }} key={index}>
                  <Skeleton variant="rounded" height={280} sx={{ borderRadius: 4 }} />
                </Grid>
                  ))
                : liveMatches.slice(0, 2).map((match) => (
                <Grid size={{ xs: 12, md: 6 }} key={match._id}>
                  <MatchSummaryCard match={match} highlight />
                </Grid>
                  ))}
              {!loading && liveMatches.length === 0 && (
                <Box sx={{ px: 1, py: 4 }}>
                  <Typography variant="body1" fontWeight={700}>
                    No live matches right now
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Start a live match from the admin tables and it will appear here instantly.
                  </Typography>
                </Box>
              )}
            </Grid>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, xl: 4 }}>
          <Card sx={{ p: { xs: 2, md: 3 }, height: "100%" }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Upcoming queue
            </Typography>
            <Grid container spacing={2}>
              {loading
                ? Array.from({ length: 2 }).map((_, index) => (
                <Grid size={{ xs: 12 }} key={index}>
                  <Skeleton variant="rounded" height={220} sx={{ borderRadius: 4 }} />
                </Grid>
                  ))
                : upcomingMatches.slice(0, 2).map((match) => (
                <Grid size={{ xs: 12 }} key={match._id}>
                  <MatchSummaryCard match={match} />
                </Grid>
                  ))}
            </Grid>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
