import { useEffect, useState } from "react";
import api from "../services/api";
import { useSnackbar } from "notistack";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
} from "@mui/material";
import SportsCricketIcon from "@mui/icons-material/SportsCricket";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import PageHeader from "../components/PageHeader";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import StatusChip from "../components/StatusChip";

interface Team {
  _id: string;
  teamName: string;
  village?: string;
}

interface Tournament {
  _id: string;
  name: string;
}

interface Match {
  _id: string;
  tournamentId: Tournament | string;
  teamA: Team | string;
  teamB: Team | string;
  overs: number;
  status: string;
  scheduledAt?: string | null;
  venue?: string;
  matchNote?: string;
  tossWinner: Team | string | null;
  battingTeam: Team | string | null;
  bowlingTeam: Team | string | null;
}

type DialogMode = "view" | "add" | "edit" | null;

export default function Matches() {
  const { enqueueSnackbar } = useSnackbar();
  const [matches, setMatches] = useState<Match[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    tournamentId: "", teamA: "", teamB: "", overs: "",
    status: "upcoming", scheduledAt: "", venue: "", matchNote: "", tossWinner: "", battingTeam: "", bowlingTeam: "",
  });

  const toDateTimeInput = (value?: string | null) => {
    if (!value) return "";

    const date = new Date(value);
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
  };

  const formatSchedule = (value?: string | null) => {
    if (!value) return "TBD";

    return new Date(value).toLocaleString(undefined, {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const fetchMatches = async () => {
    try {
      setLoading(true);
      const response: any = await api.get("/matches");
      setMatches(response.data.data);
    } catch (error) {
      console.error("Failed to fetch matches:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDropdowns = async () => {
    try {
      const [teamsRes, tournRes]: any[] = await Promise.all([
        api.get("/teams"),
        api.get("/tournaments"),
      ]);
      setTeams(teamsRes.data.data);
      setTournaments(tournRes.data.data);
    } catch (error) {
      console.error("Failed to fetch dropdowns:", error);
    }
  };

  useEffect(() => {
    fetchMatches();
    fetchDropdowns();
  }, []);

  const getName = (ref: any, fallback = "-") => {
    if (!ref) return fallback;
    if (typeof ref === "object") return ref.teamName || ref.name || fallback;
    return fallback;
  };

  const getId = (ref: any) => {
    if (!ref) return "";
    if (typeof ref === "object") return ref._id || "";
    return ref;
  };

  const handleOpen = (mode: DialogMode, match?: Match) => {
    setDialogMode(mode);
    if (match) {
      setSelectedMatch(match);
      setFormData({
        tournamentId: getId(match.tournamentId),
        teamA: getId(match.teamA),
        teamB: getId(match.teamB),
        overs: String(match.overs),
        status: match.status || "upcoming",
        scheduledAt: toDateTimeInput(match.scheduledAt),
        venue: match.venue || "",
        matchNote: match.matchNote || "",
        tossWinner: getId(match.tossWinner),
        battingTeam: getId(match.battingTeam),
        bowlingTeam: getId(match.bowlingTeam),
      });
    } else {
      setSelectedMatch(null);
      setFormData({
        tournamentId: "", teamA: "", teamB: "", overs: "",
        status: "upcoming", scheduledAt: "", venue: "", matchNote: "", tossWinner: "", battingTeam: "", bowlingTeam: "",
      });
    }
  };

  const handleClose = () => {
    setDialogMode(null);
    setSelectedMatch(null);
  };

  const handleSave = async () => {
    try {
      const payload = {
        ...formData,
        overs: Number(formData.overs),
        scheduledAt: formData.scheduledAt ? new Date(formData.scheduledAt).toISOString() : null,
      };
      if (dialogMode === "add") {
        await api.post("/matches", payload);
        enqueueSnackbar("Match added successfully", { variant: "success" });
      } else if (dialogMode === "edit" && selectedMatch) {
        await api.put(`/matches/${selectedMatch._id}`, payload);
        enqueueSnackbar("Match updated successfully", { variant: "success" });
      }
      handleClose();
      fetchMatches();
    } catch (error) {
      enqueueSnackbar("Failed to save match", { variant: "error" });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/matches/${deleteId}`);
      enqueueSnackbar("Match deleted successfully", { variant: "success" });
      fetchMatches();
    } catch (error) {
      enqueueSnackbar("Failed to delete match", { variant: "error" });
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Matches"
        subtitle="Manage cricket matches"
        buttonText="Add Match"
        onAdd={() => handleOpen("add")}
        icon={<SportsCricketIcon />}
      />

      {loading ? (
        <Box>
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} variant="rectangular" height={50} sx={{ mb: 1 }} />
          ))}
        </Box>
      ) : matches.length === 0 ? (
        <EmptyState title="No Matches" subtitle="Add a match to get started" />
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Tournament</TableCell>
                <TableCell>Team A vs Team B</TableCell>
                <TableCell>Schedule</TableCell>
                <TableCell>Venue</TableCell>
                <TableCell>Overs</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Toss Winner</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {matches.map((match) => (
                <TableRow key={match._id} hover>
                  <TableCell>{getName(match.tournamentId)}</TableCell>
                  <TableCell>{getName(match.teamA)} vs {getName(match.teamB)}</TableCell>
                  <TableCell>{formatSchedule(match.scheduledAt)}</TableCell>
                  <TableCell>{match.venue || "-"}</TableCell>
                  <TableCell>{match.overs}</TableCell>
                  <TableCell>
                    <StatusChip status={match.status} />
                  </TableCell>
                  <TableCell>{getName(match.tossWinner, "-")}</TableCell>
                  <TableCell align="center">
                    <IconButton color="info" onClick={() => handleOpen("view", match)}>
                      <VisibilityIcon />
                    </IconButton>
                    <IconButton color="primary" onClick={() => handleOpen("edit", match)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton color="error" onClick={() => setDeleteId(match._id)}>
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        message="Are you sure you want to delete this match?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />

      <Dialog open={dialogMode !== null} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          {dialogMode === "view" && "Match Details"}
          {dialogMode === "add" && "Add New Match"}
          {dialogMode === "edit" && "Edit Match"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <FormControl fullWidth disabled={dialogMode === "view"}>
              <InputLabel>Tournament</InputLabel>
              <Select
                value={formData.tournamentId}
                label="Tournament"
                onChange={(e) => setFormData({ ...formData, tournamentId: e.target.value })}
              >
                {tournaments.map((t) => (
                  <MenuItem key={t._id} value={t._id}>{t.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth disabled={dialogMode === "view"}>
              <InputLabel>Team A</InputLabel>
              <Select
                value={formData.teamA}
                label="Team A"
                onChange={(e) => setFormData({ ...formData, teamA: e.target.value })}
              >
                {teams.map((t) => (
                  <MenuItem key={t._id} value={t._id}>{t.teamName}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth disabled={dialogMode === "view"}>
              <InputLabel>Team B</InputLabel>
              <Select
                value={formData.teamB}
                label="Team B"
                onChange={(e) => setFormData({ ...formData, teamB: e.target.value })}
              >
                {teams.map((t) => (
                  <MenuItem key={t._id} value={t._id}>{t.teamName}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Overs"
              type="number"
              value={formData.overs}
              onChange={(e) => setFormData({ ...formData, overs: e.target.value })}
              disabled={dialogMode === "view"}
              fullWidth
            />
            <TextField
              label="Scheduled At"
              type="datetime-local"
              value={formData.scheduledAt}
              onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
              disabled={dialogMode === "view"}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="Venue"
              value={formData.venue}
              onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
              disabled={dialogMode === "view"}
              fullWidth
            />
            <FormControl fullWidth disabled={dialogMode === "view"}>
              <InputLabel>Status</InputLabel>
              <Select
                value={formData.status}
                label="Status"
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <MenuItem value="upcoming">Upcoming</MenuItem>
                <MenuItem value="live">Live</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label="Match Note"
              value={formData.matchNote}
              onChange={(e) => setFormData({ ...formData, matchNote: e.target.value })}
              disabled={dialogMode === "view"}
              fullWidth
              multiline
              minRows={2}
              placeholder="Example: Warriors need 38 off 24 balls"
            />
            <FormControl fullWidth disabled={dialogMode === "view"}>
              <InputLabel>Toss Winner</InputLabel>
              <Select
                value={formData.tossWinner}
                label="Toss Winner"
                onChange={(e) => setFormData({ ...formData, tossWinner: e.target.value })}
              >
                <MenuItem value="">None</MenuItem>
                {teams.map((t) => (
                  <MenuItem key={t._id} value={t._id}>{t.teamName}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth disabled={dialogMode === "view"}>
              <InputLabel>Batting Team</InputLabel>
              <Select
                value={formData.battingTeam}
                label="Batting Team"
                onChange={(e) => setFormData({ ...formData, battingTeam: e.target.value })}
              >
                <MenuItem value="">None</MenuItem>
                {teams.map((t) => (
                  <MenuItem key={t._id} value={t._id}>{t.teamName}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth disabled={dialogMode === "view"}>
              <InputLabel>Bowling Team</InputLabel>
              <Select
                value={formData.bowlingTeam}
                label="Bowling Team"
                onChange={(e) => setFormData({ ...formData, bowlingTeam: e.target.value })}
              >
                <MenuItem value="">None</MenuItem>
                {teams.map((t) => (
                  <MenuItem key={t._id} value={t._id}>{t.teamName}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>
            {dialogMode === "view" ? "Close" : "Cancel"}
          </Button>
          {dialogMode !== "view" && (
            <Button variant="contained" onClick={handleSave}>
              {dialogMode === "add" ? "Add" : "Save"}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
}
