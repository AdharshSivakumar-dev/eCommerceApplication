import { Box, Typography, Stack, alpha } from '@mui/material';
import { Check } from 'lucide-react';
import { formatTime } from '../utils/formatters';

const STEPS = ['created', 'confirmed', 'processing', 'shipped', 'delivered'];
const STEP_LABELS = ['Created', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];

export default function StatusProgressBar({ currentStatus, history = [] }) {
  const currentIndex = STEPS.indexOf(currentStatus);
  const isCancelled = currentStatus === 'cancelled';

  const historyMap = {};
  history.forEach((h) => {
    historyMap[h.status] = h.changed_at;
  });

  return (
    <Box sx={{ w: '100%', py: 4 }}>
      <Stack direction="row" justifyContent="space-between" sx={{ position: 'relative' }}>
        {STEPS.map((step, index) => {
          const isCompleted = !isCancelled && index < currentIndex;
          const isActive = !isCancelled && index === currentIndex;
          const isPending = isCancelled || index > currentIndex;
          const timestamp = historyMap[step];

          return (
            <Box key={step} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', zIndex: 1, flex: 1 }}>
              {/* Connector line */}
              {index > 0 && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: 14,
                    right: '50%',
                    height: 2,
                    width: '100%',
                    bgcolor: isCompleted || isActive ? 'success.main' : 'rgba(255,255,255,0.05)',
                    transition: 'all 0.6s cubic-bezier(0.165, 0.84, 0.44, 1)'
                  }}
                />
              )}

              {/* Status Circle */}
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid',
                  borderColor: isCompleted ? 'success.main' : (isActive ? 'primary.main' : 'rgba(255,255,255,0.1)'),
                  bgcolor: isCompleted ? 'success.main' : 'transparent',
                  boxShadow: isActive ? `0 0 20px ${alpha('#2997ff', 0.4)}` : 'none',
                  animation: isActive ? 'pulseGlow 2s infinite ease-in-out' : 'none',
                  transition: 'all 0.5s',
                  position: 'relative',
                  zIndex: 2,
                  '@keyframes pulseGlow': {
                    '0%': { boxShadow: `0 0 5px ${alpha('#2997ff', 0.2)}` },
                    '50%': { boxShadow: `0 0 25px ${alpha('#2997ff', 0.5)}` },
                    '100%': { boxShadow: `0 0 5px ${alpha('#2997ff', 0.2)}` },
                  }
                }}
              >
                {isCompleted && <Check size={14} style={{ color: '#000', strokeWidth: 4 }} />}
                {isActive && (
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main' }} />
                )}
              </Box>

              {/* Labels and Time */}
              <Typography 
                variant="caption" 
                sx={{ 
                  mt: 2, 
                  fontWeight: 800, 
                  color: isCompleted ? 'success.main' : (isActive ? 'primary.main' : 'rgba(255,255,255,0.2)'),
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  fontSize: 10
                }}
              >
                {STEP_LABELS[index]}
              </Typography>
              <Typography variant="caption" sx={{ mt: 0.5, color: 'text.secondary', fontWeight: 600, fontSize: 9, opacity: 0.4 }}>
                {timestamp ? formatTime(timestamp) : '--'}
              </Typography>
            </Box>
          );
        })}
      </Stack>

      {isCancelled && (
        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Box sx={{ px: 3, py: 1, borderRadius: 99, bgcolor: alpha('#ff453a', 0.1), border: '1px solid rgba(255,69,58,0.2)', display: 'inline-block' }}>
            <Typography variant="caption" sx={{ color: 'error.main', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.15em' }}>
              Order Cancelled
            </Typography>
          </Box>
        </Box>
      )}
    </Box>
  );
}
