import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SportsCricketIcon from "@mui/icons-material/SportsCricket";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/admin", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response: any = await api.post("/users/login", { email, password });
      const userData = response.data.data;
      if (!["admin", "scorer"].includes(userData.role)) {
        setError("This account does not have admin portal access.");
        return;
      }
      login(userData.token, {
        _id: userData._id,
        name: userData.name,
        email: userData.email,
        role: userData.role,
      });
      navigate("/admin");
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
          "radial-gradient(circle at top left, rgba(255, 179, 0, 0.25), transparent 30%), linear-gradient(135deg, #0B2E13 0%, #123524 52%, #041C10 100%)",
        p: 2,
      }}
    >
      <Card sx={{ maxWidth: 460, width: "100%", p: 2.5, borderRadius: 5 }}>
        <CardContent>
          <Stack spacing={3} sx={{ mb: 4 }}>
            <Box sx={{ textAlign: "center" }}>
              <Box
                sx={{
                  bgcolor: "#0B2E13",
                  borderRadius: 4,
                  width: 72,
                  height: 72,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mx: "auto",
                  mb: 2,
                }}
              >
                <SportsCricketIcon sx={{ color: "white", fontSize: 32 }} />
              </Box>
              <Typography variant="h4" fontWeight={700}>
                Admin Portal
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Control matches, score updates, tournaments, and operator workflows.
              </Typography>
            </Box>
          </Stack>

          {error && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              fullWidth
              autoFocus
            />
            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              fullWidth
            />
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              fullWidth
              sx={{ py: 1.5, mt: 1 }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : "Enter Portal"}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
