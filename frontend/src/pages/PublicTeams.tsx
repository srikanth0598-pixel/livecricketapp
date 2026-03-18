import { useEffect, useState } from "react";
import { Box, Card, Chip, Grid, Skeleton, Stack, Typography } from "@mui/material";
import { fetchPublicOverview } from "../services/publicApi";
import type { PublicOverview } from "../types/public";

export default function PublicTeams() {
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
          Teams Hub
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
          Browse clubs, villages, and squads being tracked across your tournaments.
        </Typography>
      </Box>

      <Grid container spacing={2.5}>
        {loading
          ? Array.from({ length: 6 }).map((_, index) => (
          <Grid size={{ xs: 12, md: 6, xl: 4 }} key={index}>
            <Skeleton variant="rounded" height={180} sx={{ borderRadius: 5 }} />
          </Grid>
            ))
          : (overview?.teams || []).map((team) => (
          <Grid size={{ xs: 12, md: 6, xl: 4 }} key={team._id}>
            <Card
              sx={{
                p: 3,
                borderRadius: 5,
                background:
                  "radial-gradient(circle at top right, rgba(27,94,32,0.12), transparent 22%), linear-gradient(180deg, #FFFFFF 0%, #F7FBF5 100%)",
              }}
            >
              <Typography variant="h5">{team.teamName}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
                {team.village || "Village not set"}
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 2 }}>
                <Chip label={`${team.playerCount || 0} players`} />
                <Chip label={`Captain: ${team.captain || "TBA"}`} />
              </Stack>
            </Card>
          </Grid>
            ))}
      </Grid>

      {!loading && (overview?.teams.length || 0) === 0 && (
        <Typography variant="body2" color="text.secondary">
          Teams will appear here once they are created in the admin portal.
        </Typography>
      )}
    </Stack>
  );
}
