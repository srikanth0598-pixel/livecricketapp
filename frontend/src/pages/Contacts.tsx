import { Box, Card, CardContent, Grid, Typography, Avatar } from "@mui/material";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";

const contacts = [
  { name: "John Doe", email: "john@example.com", phone: "+1 234 567 890" },
  { name: "Jane Smith", email: "jane@example.com", phone: "+1 987 654 321" },
  { name: "Bob Wilson", email: "bob@example.com", phone: "+1 555 123 456" },
  { name: "Alice Brown", email: "alice@example.com", phone: "+1 555 789 012" },
];

export default function Contacts() {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Contacts
      </Typography>
      <Grid container spacing={3}>
        {contacts.map((contact) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={contact.email}>
            <Card>
              <CardContent sx={{ textAlign: "center" }}>
                <Avatar sx={{ mx: "auto", mb: 2, width: 56, height: 56, bgcolor: "primary.main" }}>
                  {contact.name.charAt(0)}
                </Avatar>
                <Typography variant="h6">{contact.name}</Typography>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1, mt: 1 }}>
                  <EmailIcon fontSize="small" color="action" />
                  <Typography variant="body2">{contact.email}</Typography>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1, mt: 0.5 }}>
                  <PhoneIcon fontSize="small" color="action" />
                  <Typography variant="body2">{contact.phone}</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
