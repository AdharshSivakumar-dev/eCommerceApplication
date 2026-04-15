import { useEffect, useState, useRef } from 'react';
import { Box, Typography, alpha } from '@mui/material';
import GlassCard from './ui/GlassCard';
import { formatCurrency } from '../utils/formatters';

export default function AdminMetricCard({ label, value, icon: Icon, color = '#2997ff', isCurrency = false }) {
  const [displayValue, setDisplayValue] = useState(0);
  const animationRef = useRef(null);
  const prevValueRef = useRef(0);

  useEffect(() => {
    const numValue = typeof value === 'number' ? value : parseFloat(String(value).replace(/[^0-9.-]/g, '')) || 0;
    const duration = 1200;
    const startTime = Date.now();
    const startValue = prevValueRef.current;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startValue + (numValue - startValue) * eased;
      setDisplayValue(current);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        prevValueRef.current = numValue;
      }
    };

    animationRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationRef.current);
  }, [value]);

  const formattedValue = isCurrency
    ? formatCurrency(displayValue)
    : Math.round(displayValue).toLocaleString('en-IN');

  return (
    <GlassCard sx={{ p: 4, height: '100%', position: 'relative', overflow: 'hidden' }}>
      {/* Subtle gradient accent */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: 120,
          height: 120,
          borderRadius: '50%',
          filter: 'blur(80px)',
          opacity: 0.05,
          background: color,
          transform: 'translate(20%, -20%)',
          pointerEvents: 'none'
        }}
      />
      <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
          <Typography 
            variant="caption" 
            sx={{ 
              fontWeight: 800, 
              letterSpacing: '0.15em', 
              textTransform: 'uppercase', 
              color: 'rgba(255,255,255,0.4)' 
            }}
          >
            {label}
          </Typography>
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: 4,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: alpha(color, 0.1),
              border: `1px solid ${alpha(color, 0.2)}`,
              flexShrink: 0
            }}
          >
            <Icon size={20} style={{ color }} />
          </Box>
        </Box>
        <Box sx={{ mt: 'auto' }}>
           <Typography 
             variant="h4" 
             sx={{ 
               fontWeight: 600, 
               letterSpacing: '-0.02em',
               whiteSpace: 'nowrap',
               overflow: 'hidden',
               textOverflow: 'ellipsis'
             }}
           >
             {formattedValue}
           </Typography>
        </Box>
      </Box>
    </GlassCard>
  );
}