import { useEffect, useState } from "react";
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
import PersonIcon from "@mui/icons-material/Person";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { useSnackbar } from "notistack";
import api from "../services/api";
import PageHeader from "../components/PageHeader";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";

interface Team {
  _id: string;
  teamName: string;
}

interface Player {
  _id: string;
  name: string;
  age: number;
  position: string;
  battingStyle: string;
  bowlingStyle: string;
  teamId: Team | string;
}

type DialogMode = "view" | "add" | "edit" | null;

export default function Players() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "", age: "", position: "", battingStyle: "", bowlingStyle: "", teamId: "",
  });
  const { enqueueSnackbar } = useSnackbar();

  const fetchPlayers = async () => {
    try {
      setLoading(true);
      const response: any = await api.get("/players");
      setPlayers(response.data.data);
    } catch (error) {
      enqueueSnackbar("Failed to fetch players", { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  const fetchTeams = async () => {
    try {
      const response: any = await api.get("/teams");
      setTeams(response.data.data);
    } catch (error) {
      enqueueSnackbar("Failed to fetch teams", { variant: "error" });
    }
  };

  useEffect(() => {
    fetchPlayers();
    fetchTeams();
  }, []);

  const getTeamName = (teamId: Team | string) => {
    if (typeof teamId === "object" && teamId !== null) return teamId.teamName;
    const team = teams.find((t) => t._id === teamId);
    return team?.teamName || "-";
  };

  const getTeamId = (teamId: Team | string) => {
    if (typeof teamId === "object" && teamId !== null) return teamId._id;
    return teamId;
  };

  const handleOpen = (mode: DialogMode, player?: Player) => {
    setDialogMode(mode);
    if (player) {
      setSelectedPlayer(player);
      setFormData({
        name: player.name,
        age: String(player.age),
        position: player.position,
        battingStyle: player.battingStyle || "",
        bowlingStyle: player.bowlingStyle || "",
        teamId: getTeamId(player.teamId),
      });
    } else {
      setSelectedPlayer(null);
      setFormData({ name: "", age: "", position: "", battingStyle: "", bowlingStyle: "", teamId: "" });
    }
  };

  const handleClose = () => {
    setDialogMode(null);
    setSelectedPlayer(null);
    setFormData({ name: "", age: "", position: "", battingStyle: "", bowlingStyle: "", teamId: "" });
  };

  const handleSave = async () => {
    try {
      const payload = { ...formData, age: Number(formData.age) };
      if (dialogMode === "add") {
        await api.post("/players", payload);
        enqueueSnackbar("Player added successfully", { variant: "success" });
      } else if (dialogMode === "edit" && selectedPlayer) {
        await api.put(`/players/${selectedPlayer._id}`, payload);
        enqueueSnackbar("Player updated successfully", { variant: "success" });
      }
      handleClose();
      fetchPlayers();
    } catch (error) {
      enqueueSnackbar("Failed to save player", { variant: "error" });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/players/${deleteId}`);
      enqueueSnackbar("Player deleted successfully", { variant: "success" });
      fetchPlayers();
    } catch (error) {
      enqueueSnackbar("Failed to delete player", { variant: "error" });
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Players"
        subtitle="Manage cricket players"
        buttonText="Add Player"
        onAdd={() => handleOpen("add")}
        icon={<PersonIcon />}
      />

      {loading ? (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Age</TableCell>
                <TableCell>Position</TableCell>
                <TableCell>Batting Style</TableCell>
                <TableCell>Bowling Style</TableCell>
                <TableCell>Team</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {[...Array(5)].map((_, i) => (
                <TableRow key={i}>
                  {[...Array(7)].map((_, j) => (
                    <TableCell key={j}>
                      <Skeleton variant="text" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : players.length === 0 ? (
        <EmptyState title="No players found" subtitle="Add a player to get started" />
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Age</TableCell>
                <TableCell>Position</TableCell>
                <TableCell>Batting Style</TableCell>
                <TableCell>Bowling Style</TableCell>
                <TableCell>Team</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {players.map((player) => (
                <TableRow key={player._id} hover>
                  <TableCell>{player.name}</TableCell>
                  <TableCell>{player.age}</TableCell>
                  <TableCell>{player.position}</TableCell>
                  <TableCell>{player.battingStyle || "-"}</TableCell>
                  <TableCell>{player.bowlingStyle || "-"}</TableCell>
                  <TableCell>{getTeamName(player.teamId)}</TableCell>
                  <TableCell align="center">
                    <IconButton color="info" onClick={() => handleOpen("view", player)}>
                      <VisibilityIcon />
                    </IconButton>
                    <IconButton color="primary" onClick={() => handleOpen("edit", player)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton color="error" onClick={() => setDeleteId(player._id)}>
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
        message="Are you sure you want to delete this player?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />

      <Dialog open={dialogMode !== null} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          {dialogMode === "view" && "Player Details"}
          {dialogMode === "add" && "Add New Player"}
          {dialogMode === "edit" && "Edit Player"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <TextField
              label="Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              disabled={dialogMode === "view"}
              fullWidth
            />
            <TextField
              label="Age"
              type="number"
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
              disabled={dialogMode === "view"}
              fullWidth
            />
            <TextField
              label="Position"
              value={formData.position}
              onChange={(e) => setFormData({ ...formData, position: e.target.value })}
              disabled={dialogMode === "view"}
              fullWidth
            />
            <TextField
              label="Batting Style"
              value={formData.battingStyle}
              onChange={(e) => setFormData({ ...formData, battingStyle: e.target.value })}
              disabled={dialogMode === "view"}
              fullWidth
            />
            <TextField
              label="Bowling Style"
              value={formData.bowlingStyle}
              onChange={(e) => setFormData({ ...formData, bowlingStyle: e.target.value })}
              disabled={dialogMode === "view"}
              fullWidth
            />
            <FormControl fullWidth disabled={dialogMode === "view"}>
              <InputLabel>Team</InputLabel>
              <Select
                value={formData.teamId}
                label="Team"
                onChange={(e) => setFormData({ ...formData, teamId: e.target.value })}
              >
                {teams.map((team) => (
                  <MenuItem key={team._id} value={team._id}>{team.teamName}</MenuItem>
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
