import { Button as MuiButton, CircularProgress } from '@mui/material';
import { cn } from '../../utils/cn';

export default function Button({ 
  children, 
  variant = 'primary', 
  loading = false, 
  className, 
  disabled,
  ...props 
}) {
  const muiVariant = variant === 'ghost' ? 'text' : variant === 'secondary' ? 'outlined' : 'contained';
  const muiColor = variant === 'danger' ? 'error' : 'primary';

  return (
    <MuiButton
      variant={muiVariant}
      color={muiColor}
      disabled={loading || disabled}
      className={cn(
        "button-premium",
        className
      )}
      {...props}
    >
      {loading ? (
        <CircularProgress size={20} color="inherit" thickness={5} />
      ) : children}
    </MuiButton>
  );
}
