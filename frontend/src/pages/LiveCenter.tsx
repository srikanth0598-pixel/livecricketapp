import { useEffect, useState } from "react";
import { Box, Grid, Skeleton, Stack, Typography } from "@mui/material";
import MatchSummaryCard from "../components/MatchSummaryCard";
import { useSocket } from "../context/SocketContext";
import { fetchPublicMatches } from "../services/publicApi";
import type { PublicMatch } from "../types/public";

export default function LiveCenter() {
  const { socket } = useSocket();
  const [matches, setMatches] = useState<PublicMatch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMatches = async () => {
      try {
        const response = await fetchPublicMatches("live");
        setMatches(response.matches);
      } finally {
        setLoading(false);
      }
    };

    loadMatches();
  }, []);

  useEffect(() => {
    if (!socket) {
      return;
    }

    const refreshMatches = async () => {
      const response = await fetchPublicMatches("live");
      setMatches(response.matches);
    };

    socket.on("scorecardUpdate", refreshMatches);
    socket.on("ballUpdate", refreshMatches);

    return () => {
      socket.off("scorecardUpdate", refreshMatches);
      socket.off("ballUpdate", refreshMatches);
    };
  }, [socket]);

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h3" sx={{ fontSize: { xs: "2.4rem", md: "3.4rem" } }}>
          Live Match Center
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
          Follow active matches with score updates, recent balls, and on-field context.
        </Typography>
      </Box>

      <Grid container spacing={2.5}>
        {loading
          ? Array.from({ length: 4 }).map((_, index) => (
          <Grid size={{ xs: 12, md: 6 }} key={index}>
            <Skeleton variant="rounded" height={320} sx={{ borderRadius: 5 }} />
          </Grid>
            ))
          : matches.map((match, index) => (
          <Grid size={{ xs: 12, md: 6 }} key={match._id}>
            <MatchSummaryCard match={match} highlight={index === 0} />
          </Grid>
            ))}
      </Grid>

      {!loading && matches.length === 0 && (
        <Box sx={{ py: 6 }}>
          <Typography variant="h5">No live matches right now</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Once scorers mark a match live from the admin portal, it will appear here automatically.
          </Typography>
        </Box>
      )}
    </Stack>
  );
}
