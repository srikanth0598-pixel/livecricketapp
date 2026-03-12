import { useEffect, useState } from "react";
import api from "../services/api";
import { useSnackbar } from "notistack";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Skeleton,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
} from "@mui/material";
import TimelineIcon from "@mui/icons-material/Timeline";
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

interface Player {
  _id: string;
  name: string;
}

interface Ball {
  _id: string;
  matchId: Match | string;
  over: number;
  ball: number;
  runs: number;
  extras: number;
  wicket: boolean;
  batsman: Player | string;
  bowler: Player | string;
}

type DialogMode = "view" | "add" | "edit" | null;

export default function Balls() {
  const { enqueueSnackbar } = useSnackbar();
  const [balls, setBalls] = useState<Ball[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [selectedBall, setSelectedBall] = useState<Ball | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    matchId: "", over: "", ball: "", runs: "0",
    extras: "0", wicket: false, batsman: "", bowler: "",
  });

  const fetchBalls = async () => {
    try {
      setLoading(true);
      const response: any = await api.get("/balls");
      setBalls(response.data.data);
    } catch (error) {
      console.error("Failed to fetch balls:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDropdowns = async () => {
    try {
      const [matchesRes, playersRes]: any[] = await Promise.all([
        api.get("/matches"),
        api.get("/players"),
      ]);
      setMatches(matchesRes.data.data);
      setPlayers(playersRes.data.data);
    } catch (error) {
      console.error("Failed to fetch dropdowns:", error);
    }
  };

  useEffect(() => {
    fetchBalls();
    fetchDropdowns();
  }, []);

  const getName = (ref: any, fallback = "-") => {
    if (!ref) return fallback;
    if (typeof ref === "object") return ref.name || ref.teamName || fallback;
    return fallback;
  };

  const getId = (ref: any) => {
    if (!ref) return "";
    if (typeof ref === "object") return ref._id || "";
    return ref;
  };

  const getMatchLabel = (match: Match) => {
    const teamA = typeof match.teamA === "object" ? match.teamA.teamName : "Team A";
    const teamB = typeof match.teamB === "object" ? match.teamB.teamName : "Team B";
    return `${teamA} vs ${teamB}`;
  };

  const handleOpen = (mode: DialogMode, ball?: Ball) => {
    setDialogMode(mode);
    if (ball) {
      setSelectedBall(ball);
      setFormData({
        matchId: getId(ball.matchId),
        over: String(ball.over),
        ball: String(ball.ball),
        runs: String(ball.runs),
        extras: String(ball.extras),
        wicket: ball.wicket,
        batsman: getId(ball.batsman),
        bowler: getId(ball.bowler),
      });
    } else {
      setSelectedBall(null);
      setFormData({
        matchId: "", over: "", ball: "", runs: "0",
        extras: "0", wicket: false, batsman: "", bowler: "",
      });
    }
  };

  const handleClose = () => {
    setDialogMode(null);
    setSelectedBall(null);
  };

  const handleSave = async () => {
    try {
      const payload = {
        ...formData,
        over: Number(formData.over),
        ball: Number(formData.ball),
        runs: Number(formData.runs),
        extras: Number(formData.extras),
      };
      if (dialogMode === "add") {
        await api.post("/balls", payload);
        enqueueSnackbar("Ball added successfully", { variant: "success" });
      } else if (dialogMode === "edit" && selectedBall) {
        await api.put(`/balls/${selectedBall._id}`, payload);
        enqueueSnackbar("Ball updated successfully", { variant: "success" });
      }
      handleClose();
      fetchBalls();
    } catch (error) {
      enqueueSnackbar("Failed to save ball", { variant: "error" });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/balls/${deleteId}`);
      enqueueSnackbar("Ball deleted successfully", { variant: "success" });
      fetchBalls();
    } catch (error) {
      enqueueSnackbar("Failed to delete ball", { variant: "error" });
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Ball by Ball"
        subtitle="Manage ball-by-ball data"
        buttonText="Add Ball"
        onAdd={() => handleOpen("add")}
        icon={<TimelineIcon />}
      />

      {loading ? (
        <Box>
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} variant="rectangular" height={50} sx={{ mb: 1 }} />
          ))}
        </Box>
      ) : balls.length === 0 ? (
        <EmptyState title="No Balls" subtitle="Add a ball to get started" />
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Match</TableCell>
                <TableCell>Over.Ball</TableCell>
                <TableCell>Runs</TableCell>
                <TableCell>Extras</TableCell>
                <TableCell>Wicket</TableCell>
                <TableCell>Batsman</TableCell>
                <TableCell>Bowler</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {balls.map((b) => (
                <TableRow key={b._id} hover>
                  <TableCell>
                    {typeof b.matchId === "object" ? getMatchLabel(b.matchId as Match) : b.matchId}
                  </TableCell>
                  <TableCell>{b.over}.{b.ball}</TableCell>
                  <TableCell>{b.runs}</TableCell>
                  <TableCell>{b.extras}</TableCell>
                  <TableCell>
                    {b.wicket ? <Chip label="W" color="error" size="small" /> : "-"}
                  </TableCell>
                  <TableCell>{getName(b.batsman)}</TableCell>
                  <TableCell>{getName(b.bowler)}</TableCell>
                  <TableCell align="center">
                    <IconButton color="info" onClick={() => handleOpen("view", b)}>
                      <VisibilityIcon />
                    </IconButton>
                    <IconButton color="primary" onClick={() => handleOpen("edit", b)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton color="error" onClick={() => setDeleteId(b._id)}>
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
        message="Are you sure you want to delete this ball?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />

      <Dialog open={dialogMode !== null} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          {dialogMode === "view" && "Ball Details"}
          {dialogMode === "add" && "Add New Ball"}
          {dialogMode === "edit" && "Edit Ball"}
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
            <Box sx={{ display: "flex", gap: 2 }}>
              <TextField
                label="Over"
                type="number"
                value={formData.over}
                onChange={(e) => setFormData({ ...formData, over: e.target.value })}
                disabled={dialogMode === "view"}
                fullWidth
              />
              <TextField
                label="Ball"
                type="number"
                value={formData.ball}
                onChange={(e) => setFormData({ ...formData, ball: e.target.value })}
                disabled={dialogMode === "view"}
                fullWidth
              />
            </Box>
            <Box sx={{ display: "flex", gap: 2 }}>
              <TextField
                label="Runs"
                type="number"
                value={formData.runs}
                onChange={(e) => setFormData({ ...formData, runs: e.target.value })}
                disabled={dialogMode === "view"}
                fullWidth
              />
              <TextField
                label="Extras"
                type="number"
                value={formData.extras}
                onChange={(e) => setFormData({ ...formData, extras: e.target.value })}
                disabled={dialogMode === "view"}
                fullWidth
              />
            </Box>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.wicket}
                  onChange={(e) => setFormData({ ...formData, wicket: e.target.checked })}
                  disabled={dialogMode === "view"}
                />
              }
              label="Wicket"
            />
            <FormControl fullWidth disabled={dialogMode === "view"}>
              <InputLabel>Batsman</InputLabel>
              <Select
                value={formData.batsman}
                label="Batsman"
                onChange={(e) => setFormData({ ...formData, batsman: e.target.value })}
              >
                {players.map((p) => (
                  <MenuItem key={p._id} value={p._id}>{p.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth disabled={dialogMode === "view"}>
              <InputLabel>Bowler</InputLabel>
              <Select
                value={formData.bowler}
                label="Bowler"
                onChange={(e) => setFormData({ ...formData, bowler: e.target.value })}
              >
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
