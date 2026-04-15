import { useState } from 'react';
import { TextField, IconButton, InputAdornment } from '@mui/material';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '../../utils/cn';

export default function Input({ label, error, type = 'text', className, ...props }) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';

  return (
    <TextField
      fullWidth
      label={label}
      type={isPassword && showPassword ? 'text' : type}
      error={!!error}
      helperText={error}
      variant="outlined"
      className={cn("animate-spring-fade", className)}
      InputProps={isPassword ? {
        endAdornment: (
          <InputAdornment position="end">
            <IconButton
              onClick={() => setShowPassword(!showPassword)}
              edge="end"
              sx={{ color: 'rgba(255, 255, 255, 0.2)', '&:hover': { color: 'rgba(255, 255, 255, 0.6)' } }}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </IconButton>
          </InputAdornment>
        ),
      } : undefined}
      {...props}
    />
  );
}
