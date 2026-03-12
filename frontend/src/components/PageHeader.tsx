import { Box, Button, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  buttonText?: string;
  onAdd?: () => void;
  icon?: ReactNode;
}

export default function PageHeader({ title, subtitle, buttonText, onAdd, icon }: PageHeaderProps) {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        mb: 3,
      }}
    >
      <Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          {icon && (
            <Box
              sx={{
                bgcolor: "primary.main",
                borderRadius: 2,
                width: 44,
                height: 44,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
              }}
            >
              {icon}
            </Box>
          )}
          <Box>
            <Typography variant="h4">{title}</Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
        </Box>
      </Box>
      {buttonText && onAdd && (
        <Button variant="contained" startIcon={<AddIcon />} onClick={onAdd} size="large">
          {buttonText}
        </Button>
      )}
    </Box>
  );
}
