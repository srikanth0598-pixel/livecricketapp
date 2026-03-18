import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: {
      main: "#1B5E20",
      light: "#4CAF50",
      dark: "#0D3B12",
      contrastText: "#fff",
    },
    secondary: {
      main: "#FF8F00",
      light: "#FFB300",
      dark: "#E65100",
      contrastText: "#fff",
    },
    background: {
      default: "#F5F7FA",
      paper: "#FFFFFF",
    },
    error: {
      main: "#D32F2F",
    },
    success: {
      main: "#2E7D32",
    },
    warning: {
      main: "#ED6C02",
    },
    info: {
      main: "#0288D1",
    },
    text: {
      primary: "#1A2027",
      secondary: "#5A6B7F",
    },
  },
  typography: {
    fontFamily: "'Manrope', 'Segoe UI', sans-serif",
    h4: {
      fontWeight: 700,
      fontSize: "1.75rem",
      fontFamily: "'Barlow Semi Condensed', 'Manrope', sans-serif",
    },
    h5: {
      fontWeight: 600,
      fontFamily: "'Barlow Semi Condensed', 'Manrope', sans-serif",
    },
    h6: {
      fontWeight: 600,
      fontFamily: "'Barlow Semi Condensed', 'Manrope', sans-serif",
    },
    subtitle1: {
      fontWeight: 500,
    },
    body2: {
      color: "#5A6B7F",
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 600,
          borderRadius: 8,
          padding: "8px 20px",
        },
        containedPrimary: {
          boxShadow: "0 2px 8px rgba(27,94,32,0.25)",
          "&:hover": {
            boxShadow: "0 4px 16px rgba(27,94,32,0.35)",
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
          border: "1px solid rgba(0,0,0,0.05)",
          transition: "transform 0.2s ease, box-shadow 0.2s ease",
          "&:hover": {
            transform: "translateY(-2px)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
          },
        },
      },
    },
    MuiTableContainer: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
          border: "1px solid rgba(0,0,0,0.05)",
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          "& .MuiTableCell-head": {
            backgroundColor: "#1B5E20",
            color: "#fff",
            fontWeight: 600,
            fontSize: "0.875rem",
            padding: "14px 16px",
          },
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          "&:hover": {
            backgroundColor: "rgba(27,94,32,0.04) !important",
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          padding: "12px 16px",
          borderBottom: "1px solid rgba(0,0,0,0.06)",
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 16,
          padding: 4,
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          fontWeight: 700,
          fontSize: "1.25rem",
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: 8,
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500,
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          border: "none",
          boxShadow: "2px 0 12px rgba(0,0,0,0.06)",
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: "0 1px 12px rgba(0,0,0,0.08)",
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          margin: "2px 8px",
          "&.Mui-selected": {
            backgroundColor: "rgba(27,94,32,0.1)",
            color: "#1B5E20",
            "& .MuiListItemIcon-root": {
              color: "#1B5E20",
            },
            "&:hover": {
              backgroundColor: "rgba(27,94,32,0.15)",
            },
          },
        },
      },
    },
  },
});

export default theme;
