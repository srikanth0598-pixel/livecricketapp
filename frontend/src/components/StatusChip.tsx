import { Chip } from "@mui/material";

const statusConfig: Record<string, { color: "success" | "error" | "warning" | "info" | "default"; label: string }> = {
  upcoming: { color: "warning", label: "Upcoming" },
  live: { color: "error", label: "Live" },
  completed: { color: "success", label: "Completed" },
};

interface StatusChipProps {
  status: string;
}

export default function StatusChip({ status }: StatusChipProps) {
  const config = statusConfig[status] || { color: "default" as const, label: status };
  return (
    <Chip
      label={config.label}
      color={config.color}
      size="small"
      variant="outlined"
      sx={{ fontWeight: 600, borderWidth: 1.5 }}
    />
  );
}
