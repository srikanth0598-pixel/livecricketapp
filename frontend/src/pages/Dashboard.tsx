import { useEffect, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Chip,
  Grid,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Skeleton,
  Typography,
} from "@mui/material";
import PeopleIcon from "@mui/icons-material/People";
import GroupsIcon from "@mui/icons-material/Groups";
import PersonIcon from "@mui/icons-material/Person";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import SportsCricketIcon from "@mui/icons-material/SportsCricket";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import api from "../services/api";

interface Stats {
  users: number;
  teams: number;
  players: number;
  tournaments: number;
  matches: number;
  liveMatches: any[];
}

const statCards = (stats: Stats) => [
  { title: "Total Users", value: stats.users, icon: <PeopleIcon />, color: "#1976d2", bg: "#E3F2FD" },
  { title: "Teams", value: stats.teams, icon: <GroupsIcon />, color: "#1B5E20", bg: "#E8F5E9" },
  { title: "Players", value: stats.players, icon: <PersonIcon />, color: "#E65100", bg: "#FFF3E0" },
  { title: "Tournaments", value: stats.tournaments, icon: <EmojiEventsIcon />, color: "#7B1FA2", bg: "#F3E5F5" },
  { title: "Total Matches", value: stats.matches, icon: <SportsCricketIcon />, color: "#C62828", bg: "#FFEBEE" },
  { title: "Live Now", value: stats.liveMatches.length, icon: <FiberManualRecordIcon />, color: "#D32F2F", bg: "#FFCDD2" },
];

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    users: 0, teams: 0, players: 0, tournaments: 0, matches: 0, liveMatches: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [users, teams, players, tournaments, matches]: any[] = await Promise.all([
          api.get("/users"),
          api.get("/teams"),
          api.get("/players"),
          api.get("/tournaments"),
          api.get("/matches"),
        ]);
        const matchList = matches.data.data || [];
        setStats({
          users: users.data.data?.length || 0,
          teams: teams.data.data?.length || 0,
          players: players.data.data?.length || 0,
          tournaments: tournaments.data.data?.length || 0,
          matches: matchList.length,
          liveMatches: matchList.filter((m: any) => m.status === "live"),
        });
      } catch {
        // silently fail
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4">Dashboard</Typography>
        <Typography variant="body2" color="text.secondary">
          Welcome to Village Cricket Scorer
        </Typography>
      </Box>

      <Grid container spacing={2.5}>
        {statCards(stats).map((stat) => (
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

      {stats.liveMatches.length > 0 && (
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
              <FiberManualRecordIcon sx={{ color: "error.main", fontSize: 14, animation: "pulse 1.5s infinite" }} />
              <Typography variant="h6">Live Matches</Typography>
            </Box>
            <List disablePadding>
              {stats.liveMatches.map((match: any) => {
                const teamA = typeof match.teamA === "object" ? match.teamA.teamName : "Team A";
                const teamB = typeof match.teamB === "object" ? match.teamB.teamName : "Team B";
                return (
                  <ListItem key={match._id} sx={{ px: 0 }}>
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      <SportsCricketIcon color="primary" fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                      primary={`${teamA} vs ${teamB}`}
                      secondary={`${match.overs} overs`}
                    />
                    <Chip label="LIVE" color="error" size="small" variant="outlined" />
                  </ListItem>
                );
              })}
            </List>
          </CardContent>
        </Card>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </Box>
  );
}
