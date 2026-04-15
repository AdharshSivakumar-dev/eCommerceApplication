import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Box, Typography, Stack, Link as MuiLink } from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';
import GlassCard from '../../components/ui/GlassCard';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

export default function Register() {
  const { register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.name || form.name.trim().length < 2) errs.name = 'Name must be at least 2 characters';
    if (!form.email) errs.email = 'Email is required';
    if (!form.password || form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      const user = await register({ name: form.name.trim(), email: form.email, password: form.password });
      addToast(`Welcome, ${user.name}! Your account has been created.`, 'success');
      navigate('/products', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.detail || 'Registration failed. Please try again.';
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
          {/* Header Section */}
          <Stack alignItems="center" sx={{ mb: 6 }}>
            <Box sx={{ position: 'relative', mb: 4, display: 'flex', justifyContent: 'center' }}>
              <Box 
                sx={{ 
                  position: 'absolute', 
                  inset: -15, 
                  bgcolor: 'primary.main', 
                  filter: 'blur(30px)', 
                  opacity: 0.1 
                }} 
              />
              <img src="/logo.png" alt="Nagari" style={{ width: 80, height: 80, objectFit: 'contain', position: 'relative', zIndex: 1 }} />
            </Box>
            <Typography variant="h3" sx={{ fontWeight: 800, letterSpacing: '-0.02em', textAlign: 'center' }}>
              Join the Vision.
            </Typography>
            <Typography variant="body1" sx={{ mt: 1.5, color: 'text.secondary', textAlign: 'center', maxWidth: 300, lineHeight: 1.6 }}>
              Unlock the next generation of marketplace excellence.
            </Typography>
          </Stack>

          <form onSubmit={handleSubmit}>
            <Stack spacing={4}>
              <Input
                label="Identity Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                error={errors.name}
                placeholder="Your Name"
              />
              <Input
                label="Electronic Mail"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                error={errors.email}
                placeholder="you@gmail.com"
              />
              <Stack direction="row" spacing={3}>
                <Input
                  label="Password"
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  error={errors.password}
                  placeholder="••••••••"
                />
                <Input
                  label="Confirm"
                  type="password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  error={errors.confirmPassword}
                  placeholder="••••••••"
                />
              </Stack>
              <Button type="submit" loading={loading} fullWidth sx={{ py: 2, fontSize: 16 }}>
                Create Nagari Account
              </Button>
            </Stack>
          </form>

          <Box sx={{ mt: 6, textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Already a member?{' '}
              <MuiLink 
                component={Link} 
                to="/login" 
                sx={{ 
                  color: 'primary.main', 
                  fontWeight: 800, 
                  textDecoration: 'none',
                  '&:hover': { textDecoration: 'underline' }
                }}
              >
                Sign In
              </MuiLink>
            </Typography>
          </Box>
        </GlassCard>
      </Box>
    </Box>
  );
}
