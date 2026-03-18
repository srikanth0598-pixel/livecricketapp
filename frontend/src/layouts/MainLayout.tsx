import { useState } from "react";
import {
  AppBar,
  Avatar,
  Box,
  CssBaseline,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import GroupsIcon from "@mui/icons-material/Groups";
import PersonIcon from "@mui/icons-material/Person";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import SportsCricketIcon from "@mui/icons-material/SportsCricket";
import ScoreboardIcon from "@mui/icons-material/Scoreboard";
import TimelineIcon from "@mui/icons-material/Timeline";
import LogoutIcon from "@mui/icons-material/Logout";
import LaunchIcon from "@mui/icons-material/Launch";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const drawerWidth = 260;

const navSections = [
  {
    title: "Main",
    items: [
      { text: "Dashboard", icon: <DashboardIcon />, path: "/admin" },
    ],
  },
  {
    title: "Management",
    items: [
      { text: "Users", icon: <PeopleIcon />, path: "/admin/users" },
      { text: "Teams", icon: <GroupsIcon />, path: "/admin/teams" },
      { text: "Players", icon: <PersonIcon />, path: "/admin/players" },
    ],
  },
  {
    title: "Cricket",
    items: [
      { text: "Tournaments", icon: <EmojiEventsIcon />, path: "/admin/tournaments" },
      { text: "Matches", icon: <SportsCricketIcon />, path: "/admin/matches" },
      { text: "Scorecards", icon: <ScoreboardIcon />, path: "/admin/scorecards" },
      { text: "Ball by Ball", icon: <TimelineIcon />, path: "/admin/balls" },
    ],
  },
];

export default function MainLayout() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const isRouteActive = (path: string) =>
    path === "/admin" ? location.pathname === path : location.pathname.startsWith(path);

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  const handleLogout = () => {
    setAnchorEl(null);
    logout();
    navigate("/admin/login");
  };

  const drawerContent = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Toolbar />
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, px: 2.5, py: 1.5 }}>
        <Box
          sx={{
            bgcolor: "primary.main",
            borderRadius: 1.5,
            width: 36,
            height: 36,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <SportsCricketIcon sx={{ color: "white", fontSize: 20 }} />
        </Box>
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
            ScoreArena Admin
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Match operations portal
          </Typography>
        </Box>
      </Box>
      <Divider />
      <Box sx={{ flex: 1, overflow: "auto", py: 1 }}>
        {navSections.map((section) => (
          <Box key={section.title}>
            <Typography
              variant="caption"
              sx={{ px: 3, pt: 2, pb: 0.5, display: "block", color: "text.secondary", fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}
            >
              {section.title}
            </Typography>
            <List disablePadding>
              {section.items.map((item) => (
                <ListItem key={item.text} disablePadding>
                  <ListItemButton
                    selected={isRouteActive(item.path)}
                    onClick={() => {
                      navigate(item.path);
                      if (isMobile) setMobileOpen(false);
                    }}
                    sx={{ py: 1 }}
                  >
                    <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
                    <ListItemText
                      primary={item.text}
                      slotProps={{ primary: { fontSize: "0.9rem", fontWeight: isRouteActive(item.path) ? 600 : 400 } }}
                    />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          </Box>
        ))}
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        color="inherit"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          bgcolor: "rgba(255,255,255,0.85)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(0,0,0,0.06)",
        }}
      >
        <Toolbar>
          {isMobile && (
            <IconButton edge="start" onClick={handleDrawerToggle} sx={{ mr: 1 }}>
              <MenuIcon />
            </IconButton>
          )}
          <Box sx={{ flexGrow: 1 }} />
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <IconButton onClick={() => navigate("/")} sx={{ display: { xs: "none", sm: "inline-flex" } }}>
              <LaunchIcon />
            </IconButton>
            <Box sx={{ textAlign: "right", display: { xs: "none", sm: "block" } }}>
              <Typography variant="subtitle2" sx={{ lineHeight: 1.2 }}>
                {user?.name || "Guest"}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {user?.role || ""}
              </Typography>
            </Box>
            <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ p: 0.5 }}>
              <Avatar
                sx={{ width: 36, height: 36, bgcolor: "primary.main", fontSize: 14, fontWeight: 600 }}
              >
                {user?.name?.charAt(0)?.toUpperCase() || "G"}
              </Avatar>
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={() => setAnchorEl(null)}
              transformOrigin={{ horizontal: "right", vertical: "top" }}
              anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
            >
              <MenuItem onClick={handleLogout}>
                <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>
                Logout
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      {isMobile ? (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          sx={{ "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box" } }}
        >
          {drawerContent}
        </Drawer>
      ) : (
        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box" },
          }}
        >
          {drawerContent}
        </Drawer>
      )}

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, sm: 3 },
          width: { md: `calc(100% - ${drawerWidth}px)` },
        }}
      >
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}
