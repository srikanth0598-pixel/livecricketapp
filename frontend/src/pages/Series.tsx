import { useEffect, useState } from "react";
import { Box, Card, Chip, Grid, Skeleton, Stack, Typography } from "@mui/material";
import { fetchPublicOverview } from "../services/publicApi";
import type { PublicOverview } from "../types/public";
import { formatSeriesWindow } from "../utils/cricketFormat";

export default function Series() {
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

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h3" sx={{ fontSize: { xs: "2.4rem", md: "3.4rem" } }}>
          Series & Tournaments
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
          Showcase every competition with date windows, participating sides, and total matches covered.
        </Typography>
      </Box>

      <Grid container spacing={2.5}>
        {loading
          ? Array.from({ length: 6 }).map((_, index) => (
          <Grid size={{ xs: 12, md: 6, xl: 4 }} key={index}>
            <Skeleton variant="rounded" height={220} sx={{ borderRadius: 5 }} />
          </Grid>
            ))
          : (overview?.tournaments || []).map((tournament) => (
          <Grid size={{ xs: 12, md: 6, xl: 4 }} key={tournament._id}>
            <Card
              sx={{
                p: 3,
                borderRadius: 5,
                background:
                  "radial-gradient(circle at top right, rgba(255,179,0,0.14), transparent 22%), linear-gradient(180deg, #FFFFFF 0%, #F5FAF3 100%)",
              }}
            >
              <Typography variant="h5">{tournament.name}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
                {tournament.location || "Location TBA"}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {formatSeriesWindow(tournament.startDate, tournament.endDate)}
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 2 }}>
                <Chip label={`${tournament.teamCount} teams`} />
                <Chip label={`${tournament.matchCount} matches`} />
              </Stack>
              <Typography variant="body2" sx={{ mt: 2.25 }}>
                Organized by {tournament.organizer || "league committee"}.
              </Typography>
            </Card>
          </Grid>
            ))}
      </Grid>

      {!loading && (overview?.tournaments.length || 0) === 0 && (
        <Typography variant="body2" color="text.secondary">
          No tournaments have been added yet. Create them in the admin portal to start the public series hub.
        </Typography>
      )}
    </Stack>
  );
}
