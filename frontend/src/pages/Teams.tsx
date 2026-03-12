import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import GroupsIcon from "@mui/icons-material/Groups";
import { useSnackbar } from "notistack";
import api from "../services/api";
import PageHeader from "../components/PageHeader";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";

interface Team {
  _id: string;
  teamName: string;
  village: string;
  captain: string;
  createdBy?: { _id: string; name: string; email: string };
  players?: { _id: string; name: string }[];
}

type DialogMode = "view" | "add" | "edit" | null;

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [formData, setFormData] = useState({ teamName: "", village: "", captain: "" });
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const { enqueueSnackbar } = useSnackbar();

  const fetchTeams = async () => {
    try {
      setLoading(true);
      const response: any = await api.get("/teams");
      setTeams(response.data.data);
    } catch (error) {
      enqueueSnackbar("Failed to fetch teams", { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  const handleOpen = (mode: DialogMode, team?: Team) => {
    setDialogMode(mode);
    if (team) {
      setSelectedTeam(team);
      setFormData({
        teamName: team.teamName,
        village: team.village,
        captain: team.captain,
      });
    } else {
      setSelectedTeam(null);
      setFormData({ teamName: "", village: "", captain: "" });
    }
  };

  const handleClose = () => {
    setDialogMode(null);
    setSelectedTeam(null);
    setFormData({ teamName: "", village: "", captain: "" });
  };

  const handleSave = async () => {
    try {
      if (dialogMode === "add") {
        await api.post("/teams", formData);
        enqueueSnackbar("Team added successfully", { variant: "success" });
      } else if (dialogMode === "edit" && selectedTeam) {
        await api.put(`/teams/${selectedTeam._id}`, formData);
        enqueueSnackbar("Team updated successfully", { variant: "success" });
      }
      handleClose();
      fetchTeams();
    } catch (error) {
      enqueueSnackbar("Failed to save team", { variant: "error" });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/teams/${deleteId}`);
      enqueueSnackbar("Team deleted successfully", { variant: "success" });
      fetchTeams();
    } catch (error) {
      enqueueSnackbar("Failed to delete team", { variant: "error" });
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Teams"
        subtitle="Manage cricket teams"
        buttonText="Add Team"
        onAdd={() => handleOpen("add")}
        icon={<GroupsIcon />}
      />

      {loading ? (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Team Name</TableCell>
                <TableCell>Village</TableCell>
                <TableCell>Captain</TableCell>
                <TableCell>Players</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {[...Array(5)].map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton /></TableCell>
                  <TableCell><Skeleton /></TableCell>
                  <TableCell><Skeleton /></TableCell>
                  <TableCell><Skeleton /></TableCell>
                  <TableCell><Skeleton /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : teams.length === 0 ? (
        <EmptyState title="No teams found" subtitle="Add a team to get started" />
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Team Name</TableCell>
                <TableCell>Village</TableCell>
                <TableCell>Captain</TableCell>
                <TableCell>Players</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {teams.map((team) => (
                <TableRow key={team._id} hover>
                  <TableCell>{team.teamName}</TableCell>
                  <TableCell>{team.village}</TableCell>
                  <TableCell>{team.captain}</TableCell>
                  <TableCell>{team.players?.length || 0}</TableCell>
                  <TableCell align="center">
                    <IconButton color="info" onClick={() => handleOpen("view", team)}>
                      <VisibilityIcon />
                    </IconButton>
                    <IconButton color="primary" onClick={() => handleOpen("edit", team)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton color="error" onClick={() => setDeleteId(team._id)}>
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
        message="Are you sure you want to delete this team?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />

      <Dialog open={dialogMode !== null} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          {dialogMode === "view" && "Team Details"}
          {dialogMode === "add" && "Add New Team"}
          {dialogMode === "edit" && "Edit Team"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <TextField
              label="Team Name"
              value={formData.teamName}
              onChange={(e) => setFormData({ ...formData, teamName: e.target.value })}
              disabled={dialogMode === "view"}
              fullWidth
            />
            <TextField
              label="Village"
              value={formData.village}
              onChange={(e) => setFormData({ ...formData, village: e.target.value })}
              disabled={dialogMode === "view"}
              fullWidth
            />
            <TextField
              label="Captain"
              value={formData.captain}
              onChange={(e) => setFormData({ ...formData, captain: e.target.value })}
              disabled={dialogMode === "view"}
              fullWidth
            />
            {dialogMode === "view" && selectedTeam?.players && selectedTeam.players.length > 0 && (
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>Players:</Typography>
                {selectedTeam.players.map((p) => (
                  <Typography key={p._id} variant="body2">- {p.name}</Typography>
                ))}
              </Box>
            )}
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
