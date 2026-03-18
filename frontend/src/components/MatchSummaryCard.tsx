import {
  Box,
  Card,
  Chip,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import SportsCricketIcon from "@mui/icons-material/SportsCricket";
import type { PublicMatch } from "../types/public";
import {
  formatMatchDate,
  formatOvers,
  formatScoreline,
  getMatchContextLine,
  getStatusMeta,
} from "../utils/cricketFormat";

interface MatchSummaryCardProps {
  match: PublicMatch;
  highlight?: boolean;
}

export default function MatchSummaryCard({ match, highlight = false }: MatchSummaryCardProps) {
  const statusMeta = getStatusMeta(match.status);
  const teamA = match.teams.teamA?.teamName || "Team A";
  const teamB = match.teams.teamB?.teamName || "Team B";

  return (
    <Card
      sx={{
        height: "100%",
        p: 2.25,
        borderRadius: 5,
        position: "relative",
        overflow: "hidden",
        background: highlight
          ? "linear-gradient(140deg, #0B2E13 0%, #184D33 55%, #082313 100%)"
          : "linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(244,248,242,0.95) 100%)",
        color: highlight ? "#F8FFF8" : "text.primary",
      }}
    >
      <Box
        sx={{
          position: "absolute",
          inset: "auto -20% -35% auto",
          width: 180,
          height: 180,
          borderRadius: "50%",
          background: highlight ? "rgba(255, 179, 0, 0.16)" : "rgba(27, 94, 32, 0.08)",
        }}
      />

      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ position: "relative" }}>
        <Box>
          <Typography variant="caption" sx={{ opacity: highlight ? 0.78 : 0.7, textTransform: "uppercase", letterSpacing: 1.2 }}>
            {match.tournament?.name || "Featured Match"}
          </Typography>
          <Typography variant="body2" sx={{ opacity: highlight ? 0.85 : 0.72 }}>
            {formatMatchDate(match.scheduledAt)}
          </Typography>
        </Box>
        <Chip
          label={statusMeta.label}
          size="small"
          sx={{
            bgcolor: statusMeta.background,
            color: statusMeta.color,
            border: `1px solid ${statusMeta.border}`,
            fontWeight: 800,
            letterSpacing: 0.4,
          }}
        />
      </Stack>

      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 3, position: "relative" }}>
        <Box sx={{ maxWidth: "42%" }}>
          <Typography variant="h5" sx={{ lineHeight: 1, mb: 0.75 }}>
            {teamA}
          </Typography>
          <Typography variant="body2" sx={{ opacity: highlight ? 0.85 : 0.68 }}>
            {match.teams.teamA?.village || "Club side"}
          </Typography>
        </Box>

        <Box
          sx={{
            width: 54,
            height: 54,
            borderRadius: "50%",
            display: "grid",
            placeItems: "center",
            bgcolor: highlight ? "rgba(255,255,255,0.1)" : "rgba(27,94,32,0.08)",
            color: highlight ? "#FFCD57" : "#1B5E20",
          }}
        >
          <SportsCricketIcon />
        </Box>

        <Box sx={{ textAlign: "right", maxWidth: "42%" }}>
          <Typography variant="h5" sx={{ lineHeight: 1, mb: 0.75 }}>
            {teamB}
          </Typography>
          <Typography variant="body2" sx={{ opacity: highlight ? 0.85 : 0.68 }}>
            {match.teams.teamB?.village || "Challenger side"}
          </Typography>
        </Box>
      </Stack>

      <Box
        sx={{
          mt: 3,
          p: 2,
          borderRadius: 4,
          bgcolor: highlight ? "rgba(255,255,255,0.08)" : "rgba(9, 36, 15, 0.05)",
          position: "relative",
        }}
      >
        <Typography variant="h6">{formatScoreline(match)}</Typography>
        <Typography variant="body2" sx={{ mt: 0.5, opacity: highlight ? 0.86 : 0.72 }}>
          {match.score
            ? `${formatOvers(match.score)} overs${match.venue ? ` - ${match.venue}` : ""}`
            : match.venue || "Venue update pending"}
        </Typography>
        <Typography variant="body2" sx={{ mt: 1.1, opacity: highlight ? 0.95 : 0.76 }}>
          {getMatchContextLine(match)}
        </Typography>
      </Box>

      {match.recentBalls.length > 0 && (
        <>
          <Divider sx={{ my: 2.25, borderColor: highlight ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)" }} />
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {match.recentBalls.map((ball) => (
              <Chip
                key={ball._id}
                label={`${ball.over}.${ball.ball} ${ball.label}`}
                sx={{
                  bgcolor: ball.wicket
                    ? "rgba(198, 40, 40, 0.14)"
                    : highlight
                      ? "rgba(255,255,255,0.1)"
                      : "rgba(27,94,32,0.08)",
                  color: highlight ? "#F8FFF8" : "#17311C",
                  fontWeight: 700,
                }}
              />
            ))}
          </Stack>
        </>
      )}
    </Card>
  );
}
