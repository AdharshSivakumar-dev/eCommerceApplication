import { Box, Typography, alpha } from '@mui/material';

export default function Badge({ status = 'created', sx }) {
  const normalizedStatus = status.toLowerCase();
  
  const colors = {
    created: { main: '#fff', bg: 'rgba(255,255,255,0.1)', border: 'rgba(255,255,255,0.2)' },
    confirmed: { main: '#2997ff', bg: 'rgba(41,151,255,0.1)', border: 'rgba(41,151,255,0.2)' },
    processing: { main: '#ffd60a', bg: 'rgba(255,214,10,0.1)', border: 'rgba(255,214,10,0.2)' },
    shipped: { main: '#818cf8', bg: 'rgba(129,140,248,0.1)', border: 'rgba(129,140,248,0.2)' },
    delivered: { main: '#30d158', bg: 'rgba(48,209,88,0.1)', border: 'rgba(48,209,88,0.2)' },
    cancelled: { main: '#ff453a', bg: 'rgba(255,69,58,0.1)', border: 'rgba(255,69,58,0.2)' },
  };

  const config = colors[normalizedStatus] || colors.created;

  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 1.5,
        px: 2,
        py: 0.75,
        borderRadius: 99,
        border: `1px solid ${config.border}`,
        bgcolor: config.bg,
        backdropFilter: 'blur(10px)',
        ...sx
      }}
    >
      <Box
        sx={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          bgcolor: config.main,
          boxShadow: `0 0 10px ${config.main}`,
          animation: normalizedStatus === 'processing' ? 'pulse 2s infinite ease-in-out' : 'none',
          '@keyframes pulse': {
            '0%': { transform: 'scale(1)', opacity: 1 },
            '50%': { transform: 'scale(1.5)', opacity: 0.5 },
            '100%': { transform: 'scale(1)', opacity: 1 },
          }
        }}
      />
      <Typography
        variant="caption"
        sx={{
          fontWeight: 900,
          textTransform: 'uppercase',
          letterSpacing: '0.15em',
          color: config.main,
          fontSize: 10,
          lineHeight: 1
        }}
      >
        {status}
      </Typography>
    </Box>
  );
}
