import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar, Toolbar, Stack, Badge, IconButton, Box,
  Typography, Avatar, Menu, MenuItem, Tooltip,
  useTheme, alpha
} from '@mui/material';
import {
  ShoppingCart, Bell, LogOut, Menu as MenuIcon, X, Package,
  LayoutDashboard, ClipboardList, Box as BoxIcon, ChevronDown, User as UserIcon
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useNotifications } from '../../context/NotificationContext';
import NotificationPanel from '../NotificationPanel';
import CartDrawer from '../CartDrawer';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { totalItems } = useCart();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();

  const [anchorEl, setAnchorEl] = useState(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const handleOpenUserMenu = (event) => setAnchorEl(event.currentTarget);
  const handleCloseUserMenu = () => setAnchorEl(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
    handleCloseUserMenu();
  };

  const isActive = (path) => location.pathname === path || (path !== '/' && location.pathname.startsWith(path + '/'));

  const isExploringAdmin = location.pathname.startsWith('/admin');

  const navLinks = isExploringAdmin && isAdmin
    ? [
        { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
        { to: '/admin/products', label: 'Products', icon: BoxIcon },
      ]
    : [
        { to: '/products', label: 'Store', icon: Package },
        { to: '/orders', label: 'My Orders', icon: ClipboardList },
      ];

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar 
        position="fixed" 
        sx={{ 
          background: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'saturate(180%) blur(25px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
          boxShadow: 'none',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', minHeight: '64px !important', px: { xs: 2, sm: 4, lg: 5 } }}>
          {/* Logo */}
          <Link to={isAdmin && isExploringAdmin ? '/admin' : '/products'} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box sx={{ position: 'relative' }}>
                <Box sx={{ position: 'absolute', inset: 0, bgcolor: 'primary.main', filter: 'blur(20px)', opacity: 0.1 }} />
                <img src="/logo.png" alt="Nagari" style={{ height: 40, width: 40, objectFit: 'contain', position: 'relative', zIndex: 1 }} />
              </Box>
              <Typography 
                variant="h6" 
                sx={{ 
                  fontWeight: 800, 
                  letterSpacing: '-0.02em',
                  background: 'linear-gradient(to bottom, #fff, rgba(255,255,255,0.6))',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Nagari
              </Typography>
            </Stack>
          </Link>

          {/* Desktop Nav Links */}
          <Stack 
            direction="row" 
            spacing={0.5} 
            sx={{ 
              display: { xs: 'none', md: 'flex' },
              bgcolor: 'rgba(255, 255, 255, 0.03)',
              p: 0.75,
              borderRadius: 99,
              border: '1px solid rgba(255, 255, 255, 0.05)',
            }}
          >
            {navLinks.map((link) => {
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  style={{ textDecoration: 'none' }}
                >
                  <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    px: 3.5,
                    py: 1,
                    borderRadius: 99,
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    position: 'relative',
                    color: active ? '#fff' : 'rgba(255,255,255,0.4)',
                    bgcolor: active ? 'rgba(255,255,255,0.08)' : 'transparent',
                    '&:hover': {
                      bgcolor: active ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.05)',
                      color: '#fff',
                    }
                  }}>
                    <link.icon style={{ width: 18, height: 18, color: active ? theme.palette.primary.main : 'inherit' }} />
                    <Typography variant="body2" sx={{ fontWeight: 700, fontSize: 14 }}>{link.label}</Typography>
                  </Box>
                </Link>
              );
            })}
          </Stack>

          {/* Action Icons */}
          <Stack direction="row" spacing={{ xs: 1, sm: 2 }} alignItems="center">
            {isAdmin && !isExploringAdmin && (
              <Tooltip title="Go to Admin Panel">
                <Box
                  onClick={() => navigate('/admin')}
                  sx={{
                    px: 3, py: 1,
                    borderRadius: 99,
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    cursor: 'pointer',
                    '&:hover': { background: 'rgba(255, 255, 255, 0.1)' }
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Admin Panel</Typography>
                </Box>
              </Tooltip>
            )}

            {user && (
              <Tooltip title="Notifications">
                <IconButton onClick={() => setNotifOpen(true)} sx={{ color: 'rgba(255,255,255,0.4)' }}>
                  <Badge badgeContent={unreadCount} color="error" overlap="circular">
                    <Bell size={22} style={{ color: unreadCount > 0 ? theme.palette.primary.main : 'inherit' }} />
                  </Badge>
                </IconButton>
              </Tooltip>
            )}

            {!isExploringAdmin && (
              <Tooltip title="Cart">
                <IconButton onClick={() => setCartOpen(true)} sx={{ color: 'rgba(255,255,255,0.4)' }}>
                  <Badge badgeContent={totalItems} color="primary" overlap="circular">
                    <ShoppingCart size={22} style={{ color: totalItems > 0 ? theme.palette.primary.main : 'inherit' }} />
                  </Badge>
                </IconButton>
              </Tooltip>
            )}

            {/* Profile / Sign In */}
            {user ? (
              <Tooltip title="Account">
                <Box 
                  onClick={handleOpenUserMenu}
                  sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 1, 
                    p: 0.5, 
                    pl: 1, 
                    pr: 1.5,
                    borderRadius: 99, 
                    bgcolor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    cursor: 'pointer',
                    '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.08)' }
                  }}
                >
                  <Avatar 
                    sx={{ 
                      width: 28, 
                      height: 28, 
                      bgcolor: 'primary.main', 
                      fontSize: 12, 
                      fontWeight: 800,
                      color: '#000'
                    }}
                  >
                    {user?.name?.charAt(0)}
                  </Avatar>
                  <ChevronDown size={14} style={{ opacity: 0.3 }} />
                </Box>
              </Tooltip>
            ) : (
              <Box
                onClick={() => navigate('/login')}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  px: 4,
                  py: 1,
                  borderRadius: 99,
                  bgcolor: 'primary.main',
                  color: '#000',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  '&:hover': {
                    bgcolor: alpha(theme.palette.primary.main, 0.8),
                    transform: 'translateY(-1px)',
                    boxShadow: `0 8px 24px ${alpha(theme.palette.primary.main, 0.3)}`
                  }
                }}
              >
                <UserIcon size={18} strokeWidth={2.5} />
                <Typography variant="body2" sx={{ fontWeight: 800 }}>Sign In</Typography>
              </Box>
            )}
            
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleCloseUserMenu}
              PaperProps={{
                sx: {
                  mt: 2,
                  width: 280,
                  bgcolor: 'rgba(0,0,0,0.9)',
                  backdropFilter: 'blur(30px)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  boxShadow: '0 30px 60px -15px rgba(0,0,0,0.8)',
                  p: 1.5,
                }
              }}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            >
              <Box sx={{ px: 2, py: 1.5, mb: 1, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <Typography variant="body2" sx={{ fontWeight: 800 }}>{user?.name}</Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)', fontWeight: 600 }}>{user?.email}</Typography>
              </Box>
              <MenuItem onClick={handleLogout} sx={{ borderRadius: 2, color: 'error.main', fontWeight: 700, px: 2, py: 1.5 }}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <LogOut size={18} />
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>Sign Out of Nagari</Typography>
                </Stack>
              </MenuItem>
            </Menu>
          </Stack>
        </Toolbar>
      </AppBar>

      <NotificationPanel isOpen={notifOpen} onClose={() => setNotifOpen(false)} />
      {!isAdmin && <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />}
      
      <Toolbar /> {/* Spacer */}
    </Box>
  );
}
