import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Box, Typography, Stack, Link as MuiLink } from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';
import GlassCard from '../../components/ui/GlassCard';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

export default function Login() {
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.email) errs.email = 'Email is required';
    if (!form.password) errs.password = 'Password is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      const user = await login(form);
      addToast(`Welcome back, ${user.name}!`, 'success');
      navigate(user.role === 'admin' ? '/admin' : '/products', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.detail || 'Login failed. Please try again.';
      addToast(msg, 'error');
      if (err.response?.status === 422) {
        const details = err.response.data?.detail;
        if (Array.isArray(details)) {
          const fieldErrors = {};
          details.forEach((d) => {
            const field = d.loc?.[d.loc.length - 1];
            if (field) fieldErrors[field] = d.msg;
          });
          setErrors(fieldErrors);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3,
        position: 'relative',
        zIndex: 10
      }}
    >
      <Box sx={{ width: '100%', maxWidth: 520 }} className="animate-spring-in">
        <GlassCard sx={{ p: { xs: 6, lg: 8 } }}>
          {/* Logo Section */}
          <Stack alignItems="center" sx={{ mb: 8 }}>
            <Box sx={{ position: 'relative', mb: 4, display: 'flex', justifyContent: 'center' }}>
              <Box
                sx={{
                  position: 'absolute',
                  inset: -20,
                  bgcolor: 'primary.main',
                  filter: 'blur(40px)',
                  opacity: 0.15
                }}
              />
              <img src="/logo.png" alt="Nagari" style={{ width: 96, height: 96, objectFit: 'contain', position: 'relative', zIndex: 1 }} />
            </Box>
            <Typography variant="h3" sx={{ fontWeight: 800, letterSpacing: '-0.02em', textAlign: 'center' }}>
              Welcome back.
            </Typography>
            <Typography variant="body1" sx={{ mt: 1.5, color: 'text.secondary', textAlign: 'center', maxWidth: 300, lineHeight: 1.6 }}>
              The ancient marketplace, reimagined for the modern era.
            </Typography>
          </Stack>

          <form onSubmit={handleSubmit}>
            <Stack spacing={4}>
              <Input
                label="Email"
                type="email"
                placeholder="you@email.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                error={errors.email}
              />
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                error={errors.password}
              />
              <Button type="submit" loading={loading} fullWidth sx={{ py: 2, fontSize: 16 }}>
                Sign In to Nagari
              </Button>
            </Stack>
          </form>

          <Box sx={{ mt: 6, textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              New User Sign Up?{' '}
              <MuiLink
                component={Link}
                to="/register"
                sx={{
                  color: 'primary.main',
                  fontWeight: 800,
                  textDecoration: 'none',
                  '&:hover': { textDecoration: 'underline' }
                }}
              >
                Register
              </MuiLink>
            </Typography>
          </Box>
        </GlassCard>
      </Box>
    </Box>
  );
}
