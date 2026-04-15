import { Paper } from '@mui/material';
import { cn } from '../../utils/cn';

export default function GlassCard({ children, className, hover = false, ...props }) {
  return (
    <Paper 
      elevation={0}
      className={cn(
        "glass-card",
        "animate-spring-fade",
        hover && "glass-card-hover",
        className
      )}
      {...props}
    >
      {children}
    </Paper>
  );
}
