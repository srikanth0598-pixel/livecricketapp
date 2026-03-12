import { Box, Card, CardContent, Typography } from "@mui/material";

export default function About() {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        About
      </Typography>
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Fullstack Application
          </Typography>
          <Typography variant="body1" paragraph>
            This is a fullstack application built with React, Vite, and Material
            UI. It demonstrates routing, table components, and dialog popups.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Version 1.0.0
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
