import { useEffect, useState } from "react";
import api from "../services/api";
import { useSnackbar } from "notistack";
import { useSocket } from "../context/SocketContext";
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
import ScoreboardIcon from "@mui/icons-material/Scoreboard";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import PageHeader from "../components/PageHeader";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";

interface Match {
  _id: string;
  teamA: any;
  teamB: any;
  overs: number;
}

interface Team {
  _id: string;
  teamName: string;
}

interface Player {
  _id: string;
  name: string;
}

interface Scorecard {
  _id: string;
  matchId: Match | string;
  battingTeam: Team | string;
  totalRuns: number;
  wickets: number;
  overs: number;
  balls: number;
  currentBatsman: Player | string | null;
  currentBowler: Player | string | null;
}

type DialogMode = "view" | "add" | "edit" | null;

export default function Scorecards() {
  const { enqueueSnackbar } = useSnackbar();
  const { socket } = useSocket();
  const [scorecards, setScorecards] = useState<Scorecard[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [selectedScorecard, setSelectedScorecard] = useState<Scorecard | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    matchId: "", battingTeam: "", totalRuns: "0", wickets: "0",
    overs: "0", balls: "0", currentBatsman: "", currentBowler: "",
  });

  const fetchScorecards = async () => {
    try {
      setLoading(true);
      const response: any = await api.get("/scorecards");
      setScorecards(response.data.data);
    } catch (error) {
      console.error("Failed to fetch scorecards:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDropdowns = async () => {
    try {
      const [matchesRes, teamsRes, playersRes]: any[] = await Promise.all([
        api.get("/matches"),
        api.get("/teams"),
        api.get("/players"),
      ]);
      setMatches(matchesRes.data.data);
      setTeams(teamsRes.data.data);
      setPlayers(playersRes.data.data);
    } catch (error) {
      console.error("Failed to fetch dropdowns:", error);
    }
  };

  useEffect(() => {
    fetchScorecards();
    fetchDropdowns();
  }, []);

  // Socket listener for live updates
  useEffect(() => {
    if (!socket) return;

    const handleScorecardUpdate = (update: any) => {
      const { type, data } = update;

      setScorecards(prevScorecards => {
        switch (type) {
          case 'create':
            return [...prevScorecards, data];
          case 'update':
            return prevScorecards.map(sc =>
              sc._id === data._id ? data : sc
            );
          case 'delete':
            return prevScorecards.filter(sc => sc._id !== data._id);
          default:
            return prevScorecards;
        }
      });

      // Show notification for updates
      if (type === 'update') {
        enqueueSnackbar('Scorecard updated in real-time!', { variant: 'info' });
      } else if (type === 'create') {
        enqueueSnackbar('New scorecard added!', { variant: 'success' });
      } else if (type === 'delete') {
        enqueueSnackbar('Scorecard deleted!', { variant: 'warning' });
      }
    };

    socket.on('scorecardUpdate', handleScorecardUpdate);

    return () => {
      socket.off('scorecardUpdate', handleScorecardUpdate);
    };
  }, [socket, enqueueSnackbar]);

  const getName = (ref: any, field = "teamName") => {
    if (!ref) return "-";
    if (typeof ref === "object") return ref[field] || ref.name || "-";
    return "-";
  };

  const getId = (ref: any) => {
    if (!ref) return "";
    if (typeof ref === "object") return ref._id || "";
    return ref;
  };

  const getMatchLabel = (match: Match) => {
    const teamA = typeof match.teamA === "object" ? match.teamA.teamName : "Team A";
    const teamB = typeof match.teamB === "object" ? match.teamB.teamName : "Team B";
    return `${teamA} vs ${teamB} (${match.overs} overs)`;
  };

  const handleOpen = (mode: DialogMode, scorecard?: Scorecard) => {
    setDialogMode(mode);
    if (scorecard) {
      setSelectedScorecard(scorecard);
      setFormData({
        matchId: getId(scorecard.matchId),
        battingTeam: getId(scorecard.battingTeam),
        totalRuns: String(scorecard.totalRuns),
        wickets: String(scorecard.wickets),
        overs: String(scorecard.overs),
        balls: String(scorecard.balls),
        currentBatsman: getId(scorecard.currentBatsman),
        currentBowler: getId(scorecard.currentBowler),
      });
    } else {
      setSelectedScorecard(null);
      setFormData({
        matchId: "", battingTeam: "", totalRuns: "0", wickets: "0",
        overs: "0", balls: "0", currentBatsman: "", currentBowler: "",
      });
    }
  };

  const handleClose = () => {
    setDialogMode(null);
    setSelectedScorecard(null);
  };

  const handleSave = async () => {
    try {
      const payload = {
        ...formData,
        totalRuns: Number(formData.totalRuns),
        wickets: Number(formData.wickets),
        overs: Number(formData.overs),
        balls: Number(formData.balls),
      };
      if (dialogMode === "add") {
        await api.post("/scorecards", payload);
        enqueueSnackbar("Scorecard added successfully", { variant: "success" });
      } else if (dialogMode === "edit" && selectedScorecard) {
        await api.put(`/scorecards/${selectedScorecard._id}`, payload);
        enqueueSnackbar("Scorecard updated successfully", { variant: "success" });
      }
      handleClose();
      // No need to fetchScorecards() here - socket will handle the update
    } catch (error) {
      enqueueSnackbar("Failed to save scorecard", { variant: "error" });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/scorecards/${deleteId}`);
      enqueueSnackbar("Scorecard deleted successfully", { variant: "success" });
      // No need to fetchScorecards() here - socket will handle the update
    } catch (error) {
      enqueueSnackbar("Failed to delete scorecard", { variant: "error" });
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Scorecards"
        subtitle="Manage match scorecards"
        buttonText="Add Scorecard"
        onAdd={() => handleOpen("add")}
        icon={<ScoreboardIcon />}
      />

      {loading ? (
        <Box>
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} variant="rectangular" height={50} sx={{ mb: 1 }} />
          ))}
        </Box>
      ) : scorecards.length === 0 ? (
        <EmptyState title="No Scorecards" subtitle="Add a scorecard to get started" />
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Match</TableCell>
                <TableCell>Batting Team</TableCell>
                <TableCell>Score</TableCell>
                <TableCell>Overs</TableCell>
                <TableCell>Current Batsman</TableCell>
                <TableCell>Current Bowler</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {scorecards.map((sc) => (
                <TableRow key={sc._id} hover>
                  <TableCell>
                    {typeof sc.matchId === "object"
                      ? getMatchLabel(sc.matchId as Match)
                      : sc.matchId}
                  </TableCell>
                  <TableCell>{getName(sc.battingTeam)}</TableCell>
                  <TableCell>{sc.totalRuns}/{sc.wickets}</TableCell>
                  <TableCell>{sc.overs}.{sc.balls}</TableCell>
                  <TableCell>{getName(sc.currentBatsman, "name")}</TableCell>
                  <TableCell>{getName(sc.currentBowler, "name")}</TableCell>
                  <TableCell align="center">
                    <IconButton color="info" onClick={() => handleOpen("view", sc)}>
                      <VisibilityIcon />
                    </IconButton>
                    <IconButton color="primary" onClick={() => handleOpen("edit", sc)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton color="error" onClick={() => setDeleteId(sc._id)}>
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
        message="Are you sure you want to delete this scorecard?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />

      <Dialog open={dialogMode !== null} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          {dialogMode === "view" && "Scorecard Details"}
          {dialogMode === "add" && "Add New Scorecard"}
          {dialogMode === "edit" && "Edit Scorecard"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <FormControl fullWidth disabled={dialogMode === "view"}>
              <InputLabel>Match</InputLabel>
              <Select
                value={formData.matchId}
                label="Match"
                onChange={(e) => setFormData({ ...formData, matchId: e.target.value })}
              >
                {matches.map((m) => (
                  <MenuItem key={m._id} value={m._id}>{getMatchLabel(m)}</MenuItem>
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
                {teams.map((t) => (
                  <MenuItem key={t._id} value={t._id}>{t.teamName}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <Box sx={{ display: "flex", gap: 2 }}>
              <TextField
                label="Total Runs"
                type="number"
                value={formData.totalRuns}
                onChange={(e) => setFormData({ ...formData, totalRuns: e.target.value })}
                disabled={dialogMode === "view"}
                fullWidth
              />
              <TextField
                label="Wickets"
                type="number"
                value={formData.wickets}
                onChange={(e) => setFormData({ ...formData, wickets: e.target.value })}
                disabled={dialogMode === "view"}
                fullWidth
              />
            </Box>
            <Box sx={{ display: "flex", gap: 2 }}>
              <TextField
                label="Overs"
                type="number"
                value={formData.overs}
                onChange={(e) => setFormData({ ...formData, overs: e.target.value })}
                disabled={dialogMode === "view"}
                fullWidth
              />
              <TextField
                label="Balls"
                type="number"
                value={formData.balls}
                onChange={(e) => setFormData({ ...formData, balls: e.target.value })}
                disabled={dialogMode === "view"}
                fullWidth
              />
            </Box>
            <FormControl fullWidth disabled={dialogMode === "view"}>
              <InputLabel>Current Batsman</InputLabel>
              <Select
                value={formData.currentBatsman}
                label="Current Batsman"
                onChange={(e) => setFormData({ ...formData, currentBatsman: e.target.value })}
              >
                <MenuItem value="">None</MenuItem>
                {players.map((p) => (
                  <MenuItem key={p._id} value={p._id}>{p.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth disabled={dialogMode === "view"}>
              <InputLabel>Current Bowler</InputLabel>
              <Select
                value={formData.currentBowler}
                label="Current Bowler"
                onChange={(e) => setFormData({ ...formData, currentBowler: e.target.value })}
              >
                <MenuItem value="">None</MenuItem>
                {players.map((p) => (
                  <MenuItem key={p._id} value={p._id}>{p.name}</MenuItem>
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
