import { useEffect, useMemo, useState } from "react";
import { Box, Grid, Skeleton, Stack, Typography } from "@mui/material";
import MatchSummaryCard from "../components/MatchSummaryCard";
import { fetchPublicMatches } from "../services/publicApi";
import type { PublicMatch } from "../types/public";

export default function Fixtures() {
  const [matches, setMatches] = useState<PublicMatch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMatches = async () => {
      try {
        const response = await fetchPublicMatches();
        setMatches(response.matches);
      } finally {
        setLoading(false);
      }
    };

    loadMatches();
  }, []);

  const upcomingMatches = useMemo(
    () => matches.filter((match) => match.status === "upcoming"),
    [matches]
  );
  const completedMatches = useMemo(
    () => matches.filter((match) => match.status === "completed"),
    [matches]
  );

  return (
    <Stack spacing={4}>
      <Box>
        <Typography variant="h3" sx={{ fontSize: { xs: "2.4rem", md: "3.4rem" } }}>
          Fixtures & Results
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
          View what is coming up next and track recently completed matches from the same match center feed.
        </Typography>
      </Box>

      <Box>
        <Typography variant="h5" sx={{ mb: 2 }}>
          Upcoming fixtures
        </Typography>
        <Grid container spacing={2.5}>
          {loading
            ? Array.from({ length: 3 }).map((_, index) => (
            <Grid size={{ xs: 12, lg: 4 }} key={index}>
              <Skeleton variant="rounded" height={300} sx={{ borderRadius: 5 }} />
            </Grid>
              ))
            : upcomingMatches.map((match) => (
            <Grid size={{ xs: 12, lg: 4 }} key={match._id}>
              <MatchSummaryCard match={match} />
            </Grid>
              ))}
        </Grid>
        {!loading && upcomingMatches.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            No upcoming fixtures have been scheduled yet.
          </Typography>
        )}
      </Box>

      <Box>
        <Typography variant="h5" sx={{ mb: 2 }}>
          Recent results
        </Typography>
        <Grid container spacing={2.5}>
          {loading
            ? Array.from({ length: 3 }).map((_, index) => (
            <Grid size={{ xs: 12, lg: 4 }} key={index}>
              <Skeleton variant="rounded" height={300} sx={{ borderRadius: 5 }} />
            </Grid>
              ))
            : completedMatches.map((match) => (
            <Grid size={{ xs: 12, lg: 4 }} key={match._id}>
              <MatchSummaryCard match={match} />
            </Grid>
              ))}
        </Grid>
        {!loading && completedMatches.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            Completed matches will show here once scorecards and final statuses are updated.
          </Typography>
        )}
      </Box>
    </Stack>
  );
}
