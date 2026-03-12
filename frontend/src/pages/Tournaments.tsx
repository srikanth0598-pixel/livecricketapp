import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  OutlinedInput,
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
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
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

interface Tournament {
  _id: string;
  name: string;
  location: string;
  startDate: string;
  endDate: string;
  organizer: string;
  teams: Team[];
}

type DialogMode = "view" | "add" | "edit" | null;

export default function Tournaments() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [allTeams, setAllTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "", location: "", startDate: "", endDate: "", organizer: "", teams: [] as string[],
  });
  const { enqueueSnackbar } = useSnackbar();

  const fetchTournaments = async () => {
    try {
      setLoading(true);
      const response: any = await api.get("/tournaments");
      setTournaments(response.data.data);
    } catch (error) {
      enqueueSnackbar("Failed to fetch tournaments", { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  const fetchTeams = async () => {
    try {
      const response: any = await api.get("/teams");
      setAllTeams(response.data.data);
    } catch (error) {
      enqueueSnackbar("Failed to fetch teams", { variant: "error" });
    }
  };

  useEffect(() => {
    fetchTournaments();
    fetchTeams();
  }, []);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString();
  };

  const handleOpen = (mode: DialogMode, tournament?: Tournament) => {
    setDialogMode(mode);
    if (tournament) {
      setSelectedTournament(tournament);
      setFormData({
        name: tournament.name,
        location: tournament.location,
        startDate: tournament.startDate?.slice(0, 10) || "",
        endDate: tournament.endDate?.slice(0, 10) || "",
        organizer: tournament.organizer,
        teams: tournament.teams?.map((t) => t._id) || [],
      });
    } else {
      setSelectedTournament(null);
      setFormData({ name: "", location: "", startDate: "", endDate: "", organizer: "", teams: [] });
    }
  };

  const handleClose = () => {
    setDialogMode(null);
    setSelectedTournament(null);
    setFormData({ name: "", location: "", startDate: "", endDate: "", organizer: "", teams: [] });
  };

  const handleSave = async () => {
    try {
      if (dialogMode === "add") {
        await api.post("/tournaments", formData);
        enqueueSnackbar("Tournament added successfully", { variant: "success" });
      } else if (dialogMode === "edit" && selectedTournament) {
        await api.put(`/tournaments/${selectedTournament._id}`, formData);
        enqueueSnackbar("Tournament updated successfully", { variant: "success" });
      }
      handleClose();
      fetchTournaments();
    } catch (error) {
      enqueueSnackbar("Failed to save tournament", { variant: "error" });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/tournaments/${deleteId}`);
      enqueueSnackbar("Tournament deleted successfully", { variant: "success" });
      fetchTournaments();
    } catch (error) {
      enqueueSnackbar("Failed to delete tournament", { variant: "error" });
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Tournaments"
        subtitle="Manage cricket tournaments"
        buttonText="Add Tournament"
        onAdd={() => handleOpen("add")}
        icon={<EmojiEventsIcon />}
      />

      {loading ? (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Location</TableCell>
                <TableCell>Dates</TableCell>
                <TableCell>Organizer</TableCell>
                <TableCell>Teams</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {[...Array(5)].map((_, i) => (
                <TableRow key={i}>
                  {[...Array(6)].map((_, j) => (
                    <TableCell key={j}>
                      <Skeleton variant="text" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : tournaments.length === 0 ? (
        <EmptyState title="No tournaments found" subtitle="Add a tournament to get started" />
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Location</TableCell>
                <TableCell>Dates</TableCell>
                <TableCell>Organizer</TableCell>
                <TableCell>Teams</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tournaments.map((t) => (
                <TableRow key={t._id} hover>
                  <TableCell>{t.name}</TableCell>
                  <TableCell>{t.location}</TableCell>
                  <TableCell>{formatDate(t.startDate)} - {formatDate(t.endDate)}</TableCell>
                  <TableCell>{t.organizer}</TableCell>
                  <TableCell>
                    {t.teams?.map((team) => (
                      <Chip key={team._id} label={team.teamName} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                    ))}
                  </TableCell>
                  <TableCell align="center">
                    <IconButton color="info" onClick={() => handleOpen("view", t)}>
                      <VisibilityIcon />
                    </IconButton>
                    <IconButton color="primary" onClick={() => handleOpen("edit", t)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton color="error" onClick={() => setDeleteId(t._id)}>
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
        message="Are you sure you want to delete this tournament?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />

      <Dialog open={dialogMode !== null} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          {dialogMode === "view" && "Tournament Details"}
          {dialogMode === "add" && "Add New Tournament"}
          {dialogMode === "edit" && "Edit Tournament"}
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
              label="Location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              disabled={dialogMode === "view"}
              fullWidth
            />
            <TextField
              label="Start Date"
              type="date"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              disabled={dialogMode === "view"}
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              label="End Date"
              type="date"
              value={formData.endDate}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              disabled={dialogMode === "view"}
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              label="Organizer"
              value={formData.organizer}
              onChange={(e) => setFormData({ ...formData, organizer: e.target.value })}
              disabled={dialogMode === "view"}
              fullWidth
            />
            <FormControl fullWidth disabled={dialogMode === "view"}>
              <InputLabel>Teams</InputLabel>
              <Select
                multiple
                value={formData.teams}
                onChange={(e) => setFormData({ ...formData, teams: e.target.value as string[] })}
                input={<OutlinedInput label="Teams" />}
                renderValue={(selected) => (
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                    {selected.map((id) => {
                      const team = allTeams.find((t) => t._id === id);
                      return <Chip key={id} label={team?.teamName || id} size="small" />;
                    })}
                  </Box>
                )}
              >
                {allTeams.map((team) => (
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
