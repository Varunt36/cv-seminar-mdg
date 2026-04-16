import { useEffect, useState, useMemo } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Checkbox,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
  Chip,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import { supabase, type Attendee } from "./lib/supabase";

function App() {
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newCourse, setNewCourse] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchAttendees = async () => {
    const { data } = await supabase
      .from("attendance")
      .select("*")
      .order("name");
    if (data) setAttendees(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchAttendees();
  }, []);

  const togglePresent = async (attendee: Attendee) => {
    const newValue = !attendee.is_present;
    setAttendees((prev) =>
      prev.map((a) => (a.id === attendee.id ? { ...a, is_present: newValue } : a))
    );
    await supabase
      .from("attendance")
      .update({ is_present: newValue })
      .eq("id", attendee.id);
  };

  const addAttendee = async () => {
    if (!newName.trim()) return;
    const { data } = await supabase
      .from("attendance")
      .insert({
        name: newName.trim(),
        email: newEmail.trim() || null,
        course: newCourse.trim() || null,
      })
      .select()
      .single();
    if (data) {
      setAttendees((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)));
    }
    setNewName("");
    setNewEmail("");
    setNewCourse("");
    setDialogOpen(false);
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return attendees.filter((a) => a.name.toLowerCase().includes(q));
  }, [attendees, search]);

  const notMarked = filtered.filter((a) => !a.is_present);
  const present = filtered.filter((a) => a.is_present);
  const totalPresent = attendees.filter((a) => a.is_present).length;
  const totalAbsent = attendees.length - totalPresent;

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <Typography>Loading...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f5f5f5" }}>
      {/* Header */}
      <Box
        sx={{
          background: "linear-gradient(135deg, #1a237e, #4a148c)",
          color: "white",
          textAlign: "center",
          py: 2.5,
          px: 2,
        }}
      >
        <Typography variant="overline" sx={{ letterSpacing: 2, opacity: 0.85 }}>
          Hariprabodham Germany Presents
        </Typography>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Samanvay
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.8 }}>
          Where Career Meets Clarity
        </Typography>
      </Box>

      {/* Search + Add */}
      <Box sx={{ px: 3, py: 2, bgcolor: "white", borderBottom: "1px solid #e0e0e0", display: "flex", gap: 2, alignItems: "center" }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Search by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: "#999" }} />
                </InputAdornment>
              ),
            },
          }}
        />
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setDialogOpen(true)}
          sx={{ whiteSpace: "nowrap", textTransform: "none" }}
        >
          Add Attendee
        </Button>
      </Box>

      {/* Stats */}
      <Box sx={{ px: 3, py: 1.2, bgcolor: "white", borderBottom: "1px solid #e0e0e0", display: "flex", gap: 3 }}>
        <Chip label={`Total: ${attendees.length}`} size="small" variant="outlined" />
        <Chip label={`Present: ${totalPresent}`} size="small" color="success" variant="outlined" />
        <Chip label={`Absent: ${totalAbsent}`} size="small" color="error" variant="outlined" />
      </Box>

      {/* Two panels */}
      <Box sx={{ display: "flex", flex: 1, minHeight: "calc(100vh - 220px)" }}>
        {/* Left: Not Marked */}
        <Box sx={{ flex: 1, borderRight: "1px solid #e0e0e0", p: 2 }}>
          <Typography
            variant="subtitle2"
            sx={{
              color: "#c62828",
              textTransform: "uppercase",
              letterSpacing: 0.5,
              mb: 1.5,
              pb: 1,
              borderBottom: "2px solid #ffcdd2",
            }}
          >
            Not Marked ({notMarked.length})
          </Typography>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.8 }}>
            {notMarked.map((a) => (
              <Paper
                key={a.id}
                variant="outlined"
                sx={{
                  p: "8px 14px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  cursor: "pointer",
                  "&:hover": { bgcolor: "#fafafa" },
                }}
                onClick={() => togglePresent(a)}
              >
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {a.name}
                </Typography>
                <Checkbox checked={false} size="small" sx={{ p: 0 }} />
              </Paper>
            ))}
            {notMarked.length === 0 && (
              <Typography variant="body2" sx={{ color: "#999", textAlign: "center", py: 4 }}>
                {search ? "No matches" : "Everyone is present!"}
              </Typography>
            )}
          </Box>
        </Box>

        {/* Right: Present */}
        <Box sx={{ flex: 1, p: 2, bgcolor: "#f1f8e9" }}>
          <Typography
            variant="subtitle2"
            sx={{
              color: "#2e7d32",
              textTransform: "uppercase",
              letterSpacing: 0.5,
              mb: 1.5,
              pb: 1,
              borderBottom: "2px solid #c8e6c9",
            }}
          >
            Present ({present.length})
          </Typography>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.8 }}>
            {present.map((a) => (
              <Paper
                key={a.id}
                variant="outlined"
                sx={{
                  p: "8px 14px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  cursor: "pointer",
                  borderColor: "#c8e6c9",
                  "&:hover": { bgcolor: "#e8f5e9" },
                }}
                onClick={() => togglePresent(a)}
              >
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {a.name}
                </Typography>
                <Checkbox checked size="small" color="success" sx={{ p: 0 }} />
              </Paper>
            ))}
            {present.length === 0 && (
              <Typography variant="body2" sx={{ color: "#999", textAlign: "center", py: 4 }}>
                {search ? "No matches" : "No one marked present yet"}
              </Typography>
            )}
          </Box>
        </Box>
      </Box>

      {/* Add Attendee Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Add Attendee</DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, pt: "16px !important" }}>
          <TextField
            label="Name"
            required
            fullWidth
            size="small"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            autoFocus
          />
          <TextField
            label="Email"
            fullWidth
            size="small"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
          />
          <TextField
            label="Course"
            fullWidth
            size="small"
            value={newCourse}
            onChange={(e) => setNewCourse(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={addAttendee} disabled={!newName.trim()}>
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default App;
