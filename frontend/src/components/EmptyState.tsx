import { Box, Typography } from "@mui/material";
import InboxIcon from "@mui/icons-material/Inbox";
import type { ReactNode } from "react";

interface EmptyStateProps {
  icon?: ReactNode;
  title?: string;
  subtitle?: string;
}

export default function EmptyState({
  icon = <InboxIcon sx={{ fontSize: 64, color: "text.disabled" }} />,
  title = "No data found",
  subtitle = "Get started by adding a new record.",
}: EmptyStateProps) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        py: 8,
        opacity: 0.7,
      }}
    >
      {icon}
      <Typography variant="h6" sx={{ mt: 2, color: "text.secondary" }}>
        {title}
      </Typography>
      <Typography variant="body2" color="text.disabled">
        {subtitle}
      </Typography>
    </Box>
  );
}
