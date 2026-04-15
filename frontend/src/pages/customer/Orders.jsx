import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Box, Typography, Stack, IconButton, alpha } from '@mui/material';
import { Package, ChevronRight, Clock } from 'lucide-react';
import { getOrders } from '../../api/ordersAPI';
import { useToast } from '../../components/ui/Toast';
import GlassCard from '../../components/ui/GlassCard';
import Badge from '../../components/ui/Badge';
import { PageLoader } from '../../components/ui/Loader';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { addToast } = useToast();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await getOrders();
      setOrders(res.data);
    } catch (err) {
      addToast('Failed to load orders', 'error');
    } finally {
      setTimeout(() => setLoading(false), 300);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <Container maxWidth="md" sx={{ py: 8 }}>
      <Box sx={{ mb: 10 }} className="animate-spring-in">
        <Typography variant="h1" sx={{ fontWeight: 900, mb: 1, letterSpacing: '-0.05em' }}>
          My Orders.
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 600 }}>
          Track and manage your premium acquisitions.
        </Typography>
      </Box>

      {orders.length === 0 ? (
        <Box 
          sx={{ 
            py: 20, 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            textAlign: 'center' 
          }} 
          className="animate-spring-fade"
        >
          <Box sx={{ 
            width: 80, height: 80, borderRadius: '40px', 
            bgcolor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', 
            display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 4 
          }}>
            <Package size={32} style={{ color: 'rgba(255,255,255,0.1)' }} />
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>No purchases found.</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 6, maxWidth: 240, mx: 'auto', lineHeight: 1.6 }}>
            Start exploring the marketplace to build your collection.
          </Typography>
          <Box
            component="button"
            onClick={() => navigate('/products')}
            sx={{
              px: 6, py: 1.5, 
              borderRadius: 99, 
              border: '1px solid rgba(255,255,255,0.1)', 
              bgcolor: 'rgba(255,255,255,0.03)',
              color: 'rgba(255,255,255,0.8)',
              fontWeight: 800,
              fontSize: 12,
              textTransform: 'uppercase',
              letterSpacing: '0.15em',
              cursor: 'pointer',
              transition: 'all 0.3s',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.08)', color: '#fff' }
            }}
          >
            Go to Store
          </Box>
        </Box>
      ) : (
        <Stack spacing={3}>
          {orders.map((order, i) => (
            <GlassCard
              key={order.id}
              onClick={() => navigate(`/orders/${order.id}`)}
              sx={{
                p: 4,
                cursor: 'pointer',
                transition: 'all 0.3s cubic-bezier(0.165, 0.84, 0.44, 1)',
                '&:hover': {
                  bgcolor: 'rgba(255,255,255,0.04)',
                  transform: 'scale(1.01)',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
                  '& .chevron-icon': {
                    bgcolor: 'primary.main',
                    color: '#000',
                    transform: 'translateX(4px)'
                  }
                },
                animation: `spring-in 0.8s cubic-bezier(0.175, 0.885, 0.32, 1) forwards`,
                animationDelay: `${0.1 + i * 0.05}s`,
                opacity: 0
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={4}>
                <Box>
                  <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1.5 }}>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.2)', fontWeight: 800, fontFamily: 'monospace', letterSpacing: '0.1em' }}>
                      REF: {order.id.split('-')[0]}
                    </Typography>
                    <Badge status={order.status} />
                  </Stack>
                  
                  <Stack direction="row" spacing={2} alignItems="center" sx={{ opacity: 0.4 }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Clock size={14} />
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>{formatDate(order.created_at)}</Typography>
                    </Stack>
                    <Box sx={{ width: 4, height: 4, borderRadius: '50%', bgcolor: 'currentColor' }} />
                    <Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                      {order.item_count} {order.item_count === 1 ? 'Asset' : 'Assets'}
                    </Typography>
                  </Stack>
                </Box>

                <Stack direction="row" spacing={4} alignItems="center">
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', display: 'block' }}>Valuation</Typography>
                    <Typography variant="h4" sx={{ fontWeight: 900 }}>{formatCurrency(order.total_amount)}</Typography>
                  </Box>
                  <Box 
                    className="chevron-icon"
                    sx={{ 
                      width: 44, height: 44, borderRadius: '50%', 
                      bgcolor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', 
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'all 0.3s',
                      color: 'rgba(255,255,255,0.2)'
                    }}
                  >
                    <ChevronRight size={20} />
                  </Box>
                </Stack>
              </Stack>
            </GlassCard>
          ))}
        </Stack>
      )}
      <Box sx={{ py: 10 }} />
    </Container>
  );
}
