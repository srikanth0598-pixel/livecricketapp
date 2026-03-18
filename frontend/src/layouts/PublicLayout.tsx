import { useMemo, useState } from "react";
import {
  AppBar,
  Box,
  Button,
  Container,
  Drawer,
  IconButton,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import SportsCricketIcon from "@mui/icons-material/SportsCricket";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

const navItems = [
  { label: "Home", path: "/" },
  { label: "Live", path: "/live" },
  { label: "Fixtures", path: "/fixtures" },
  { label: "Series", path: "/series" },
  { label: "Teams", path: "/teams" },
];

export default function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const activePath = useMemo(() => location.pathname, [location.pathname]);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at top left, rgba(255, 179, 0, 0.16), transparent 26%), radial-gradient(circle at bottom right, rgba(27, 94, 32, 0.12), transparent 30%), linear-gradient(180deg, #F6FBF4 0%, #EDF6EE 100%)",
      }}
    >
      <AppBar
        position="sticky"
        color="transparent"
        elevation={0}
        sx={{
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid rgba(11, 46, 19, 0.08)",
          backgroundColor: "rgba(246, 251, 244, 0.82)",
        }}
      >
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ py: 1 }}>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flexGrow: 1 }}>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 3,
                  display: "grid",
                  placeItems: "center",
                  background: "linear-gradient(135deg, #0B2E13 0%, #1B5E20 100%)",
                  color: "white",
                }}
              >
                <SportsCricketIcon />
              </Box>
              <Box>
                <Typography variant="h5" sx={{ lineHeight: 1 }}>
                  ScoreArena
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Live cricket for leagues, villages, and tournaments
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1} sx={{ display: { xs: "none", md: "flex" } }}>
              {navItems.map((item) => (
                <Button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  sx={{
                    color: activePath === item.path ? "#0B2E13" : "text.secondary",
                    fontWeight: activePath === item.path ? 800 : 600,
                    bgcolor: activePath === item.path ? "rgba(27, 94, 32, 0.08)" : "transparent",
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </Stack>

            <Button
              variant="contained"
              onClick={() => navigate("/admin/login")}
              sx={{ ml: 2, display: { xs: "none", md: "inline-flex" } }}
            >
              Admin Portal
            </Button>

            <IconButton sx={{ display: { xs: "inline-flex", md: "none" } }} onClick={() => setMobileOpen(true)}>
              <MenuIcon />
            </IconButton>
          </Toolbar>
        </Container>
      </AppBar>

      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{ display: { xs: "block", md: "none" } }}
      >
        <Box sx={{ width: 280, p: 2 }}>
          <Stack spacing={1}>
            {navItems.map((item) => (
              <Button
                key={item.path}
                onClick={() => {
                  navigate(item.path);
                  setMobileOpen(false);
                }}
                sx={{ justifyContent: "flex-start", py: 1.5 }}
              >
                {item.label}
              </Button>
            ))}
            <Button variant="contained" onClick={() => navigate("/admin/login")} sx={{ mt: 1 }}>
              Admin Portal
            </Button>
          </Stack>
        </Box>
      </Drawer>

      <Container maxWidth="xl" sx={{ py: { xs: 3, md: 5 } }}>
        <Outlet />
      </Container>

      <Box
        component="footer"
        sx={{
          px: 2,
          py: 3,
          borderTop: "1px solid rgba(11, 46, 19, 0.08)",
          backgroundColor: "rgba(255,255,255,0.5)",
        }}
      >
        <Container maxWidth="xl">
          <Typography variant="body2" color="text.secondary">
            ScoreArena brings together live scores, fixtures, series coverage, and the admin controls behind the scenes.
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}
