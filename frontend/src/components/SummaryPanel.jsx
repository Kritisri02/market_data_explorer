import { Grid, Card, CardContent, Typography, Box } from "@mui/material";
import ShowChartIcon      from "@mui/icons-material/ShowChart";
import TrendingUpIcon     from "@mui/icons-material/TrendingUp";
import TrendingDownIcon   from "@mui/icons-material/TrendingDown";
import CalendarMonthIcon  from "@mui/icons-material/CalendarMonth";
import PriceChangeIcon    from "@mui/icons-material/PriceChange";

const CARDS = [
  { key: "total_ce",       label: "CE Contracts",    color: "#2e7d32", border: "#66bb6a", Icon: TrendingUpIcon   },
  { key: "total_pe",       label: "PE Contracts",    color: "#c62828", border: "#ef5350", Icon: TrendingDownIcon },
  { key: "total_fut",      label: "FUT Contracts",   color: "#e65100", border: "#ffa726", Icon: ShowChartIcon    },
  { key: "unique_expiries",label: "Unique Expiries", color: "#1565c0", border: "#42a5f5", Icon: CalendarMonthIcon},
  { key: "unique_strikes", label: "Unique Strikes",  color: "#6a1b9a", border: "#ab47bc", Icon: PriceChangeIcon  },
];

function StatCard({ label, value, color, border, Icon }) {
  return (
    <Card sx={{ borderLeft: `4px solid ${border}`, height: "100%" }}>
      <CardContent sx={{ display: "flex", alignItems: "center", gap: 1.5, py: "14px !important" }}>
        <Icon sx={{ color: border, fontSize: 32 }} />
        <Box>
          <Typography variant="caption" color="text.secondary" display="block">{label}</Typography>
          <Typography variant="h6" fontWeight={700} color={color} lineHeight={1.2}>
            {value != null ? value.toLocaleString() : "—"}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}

export default function SummaryPanel({ metadata }) {
  if (!metadata) return null;
  return (
    <Box>
      <Typography variant="h6" gutterBottom>Contract Summary</Typography>
      <Grid container spacing={2}>
        {CARDS.map(({ key, ...rest }) => (
          <Grid item xs={6} sm={4} md key={key}>
            <StatCard value={metadata[key]} {...rest} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
