import { useEffect, useState } from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import { 
  Container, Box, Typography, Stack, Grid, Button as MuiButton, 
  IconButton, alpha, Divider, Link, Avatar
} from '@mui/material';
import { 
  Package, Truck, CheckCircle, Clock, MapPin, 
  ChevronLeft, ExternalLink, ShieldCheck, Box as BoxIcon, X
} from 'lucide-react';
import { getOrder, getOrderHistory } from '../../api/ordersAPI';
import { useWebSocket } from '../../hooks/useWebSocket';
import { useToast } from '../../components/ui/Toast';
import GlassCard from '../../components/ui/GlassCard';
import StatusProgressBar from '../../components/StatusProgressBar';
import { PageLoader } from '../../components/ui/Loader';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import Button from '../../components/ui/Button';

const STATUS_DESCRIPTION = {
  created: 'Your order has been received and is waiting for confirmation.',
  confirmed: 'Payment verified and order confirmed by the marketplace.',
  processing: 'Our team is preparing your items and checking quality.',
  shipped: 'Order is on its way! Dispatched via Nagari Express.',
  delivered: 'Successfully delivered to your doorstep. Enjoy!',
  cancelled: 'This order was cancelled and a refund has been initiated.',
};

export default function TrackOrder() {
  const { id } = useParams();
  const { addToast } = useToast();
  const [order, setOrder] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTrackData = async (showToast = false) => {
    try {
      const [orderRes, histRes] = await Promise.all([
        getOrder(id),
        getOrderHistory(id),
      ]);
      setOrder(orderRes.data);
      setHistory(histRes.data.history || []);
      if (showToast) addToast(`Order Status Updated: ${orderRes.data.status}`, 'info');
    } catch (err) {
      addToast('Failed to load tracking data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrackData();
  }, [id]);

  useWebSocket(`/ws/orders/${id}`, (data) => {
    if (data.type === 'status_update') {
      fetchTrackData(true);
    }
  }, !!order);

  if (loading) return <PageLoader />;
  if (!order) return (
    <Container maxWidth="sm" sx={{ py: 20, textAlign: 'center' }}>
       <Box sx={{ w: 80, h: 80, bg: 'rgba(255,255,255,0.02)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 4, mx: 'auto' }}>
          <X size={32} style={{ color: '#ff453a' }} />
       </Box>
       <Typography variant="h4" sx={{ fontWeight: 800 }}>Order Not Found</Typography>
       <Button component={RouterLink} to="/orders" sx={{ mt: 4 }}>Back to My Orders</Button>
    </Container>
  );

  return (
    <Container maxWidth="lg" sx={{ py: 8 }}>
      <Link 
        component={RouterLink} 
        to="/orders" 
        sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 1.5, 
          color: 'text.secondary', 
          textDecoration: 'none', 
          mb: 6,
          '&:hover': { color: '#fff' }
        }} 
        className="animate-spring-in"
      >
        <ChevronLeft size={16} />
        <Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em' }}>Orders</Typography>
      </Link>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: { md: 'flex-end' }, gap: 6, mb: 10 }} className="animate-spring-in">
        <Box>
          <Typography variant="h1" sx={{ fontWeight: 900, letterSpacing: '-0.05em', mb: 1.5 }}>Tracking Package.</Typography>
          <Stack direction="row" spacing={2} alignItems="center" sx={{ opacity: 0.4 }}>
             <Typography variant="caption" sx={{ fontWeight: 800, fontFamily: 'monospace' }}>REF: {order.id}</Typography>
             <Box sx={{ width: 4, height: 4, borderRadius: '50%', bgcolor: 'currentColor' }} />
             <Typography variant="caption" sx={{ fontWeight: 600 }}>Placed {formatDateTime(order.created_at)}</Typography>
          </Stack>
        </Box>
        
        <Box sx={{ bgcolor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 8, p: 3, px: 5, textAlign: 'center' }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', mb: 0.5, display: 'block' }}>Total Investment</Typography>
          <Typography variant="h3" sx={{ fontWeight: 900 }}>{formatCurrency(order.total_amount)}</Typography>
        </Box>
      </Box>

      {/* Hero tracking visual */}
      <GlassCard sx={{ p: { xs: 4, md: 8 }, mb: 8, position: 'relative', overflow: 'hidden' }} className="animate-spring-in">
        <Box sx={{ position: 'absolute', top: 0, right: 0, p: 8, opacity: 0.03, pointerEvents: 'none' }}>
           <Truck size={200} />
        </Box>
        
        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 6 }}>
            <Stack direction="row" spacing={2} alignItems="center">
               <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: 'primary.main', boxShadow: `0 0 15px ${alpha('#2997ff', 0.6)}`, animation: 'pulse 2s infinite' }} />
               <Typography variant="caption" sx={{ fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.2em' }}>{order.status}</Typography>
            </Stack>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em' }} sx={{ display: { xs: 'none', sm: 'block' } }}>Verified via Nagari Express</Typography>
          </Stack>
          
          <Box sx={{ mb: 10 }}>
            <StatusProgressBar currentStatus={order.status} history={history} />
          </Box>

          <Box sx={{ bgcolor: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(20px)', borderRadius: 8, p: 4, border: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: 4, alignItems: 'flex-start' }}>
             <Box sx={{ width: 56, height: 56, borderRadius: 3, bgcolor: alpha('#2997ff', 0.1), border: '1px solid rgba(41,151,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Clock size={28} style={{ color: '#2997ff' }} />
             </Box>
             <Box>
                <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>Latest Milestone</Typography>
                <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 500, lineHeight: 1.6 }}>{STATUS_DESCRIPTION[order.status.toLowerCase()] || STATUS_DESCRIPTION.created}</Typography>
             </Box>
          </Box>
        </Box>
      </GlassCard>

      <Grid container spacing={6}>
        {/* Package Contents */}
        <Grid item xs={12} md={6}>
          <GlassCard sx={{ p: 5, height: '100%' }} className="animate-spring-in">
             <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 5 }}>
                <BoxIcon size={20} style={{ opacity: 0.2 }} />
                <Typography variant="h5" sx={{ fontWeight: 800 }}>Package Registry</Typography>
             </Stack>
             <Stack spacing={4}>
                {order.items?.map((item) => (
                  <Stack key={item.id} direction="row" spacing={3} alignItems="center">
                    <Avatar 
                      src={item.product_image_url} 
                      variant="rounded" 
                      sx={{ width: 64, height: 64, borderRadius: 3, border: '1px solid rgba(255,255,255,0.05)', bgcolor: 'rgba(255,255,255,0.02)' }} 
                    />
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="body1" sx={{ fontWeight: 800, mb: 0.5 }}>{item.product_name}</Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                        {item.quantity} Unit &middot; {formatCurrency(item.unit_price)}
                      </Typography>
                    </Box>
                  </Stack>
                ))}
             </Stack>
          </GlassCard>
        </Grid>

        {/* Status History Timeline */}
        <Grid item xs={12} md={6}>
          <GlassCard sx={{ p: 5, height: '100%' }} className="animate-spring-in">
             <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 5 }}>
                <Clock size={20} style={{ opacity: 0.2 }} />
                <Typography variant="h5" sx={{ fontWeight: 800 }}>Activity History</Typography>
             </Stack>
             <Box sx={{ position: 'relative', pl: 3 }}>
                <Box sx={{ position: 'absolute', left: 2, top: 8, bottom: 8, width: 2, bgcolor: 'rgba(255,255,255,0.05)' }} />
                <Stack spacing={4}>
                  {history.map((step, i) => (
                    <Box key={i} sx={{ position: 'relative' }}>
                       <Box 
                          sx={{ 
                            position: 'absolute', left: -25, top: 4, 
                            width: 10, height: 10, borderRadius: '50%', 
                            bgcolor: i === 0 ? 'primary.main' : 'rgba(255,255,255,0.1)',
                            boxShadow: i === 0 ? `0 0 10px ${alpha('#2997ff', 0.4)}` : 'none',
                            zIndex: 2
                          }} 
                       />
                       <Box>
                          <Typography variant="body1" sx={{ fontWeight: 800, opacity: i === 0 ? 1 : 0.4 }}>
                             {step.status.charAt(0).toUpperCase() + step.status.slice(1)}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', display: 'block', mt: 0.5, opacity: i === 0 ? 0.6 : 0.2 }}>
                             {formatDateTime(step.changed_at)}
                          </Typography>
                       </Box>
                    </Box>
                  ))}
                </Stack>
             </Box>
          </GlassCard>
        </Grid>
      </Grid>

      <Stack sx={{ mt: 10, alignItems: 'center' }} spacing={4} className="animate-spring-in">
         <Button 
            sx={{ px: 8, py: 1.5, borderRadius: 99, border: '1px solid rgba(255,255,255,0.1)', bgcolor: 'rgba(255,255,255,0.03)' }}
         >
            <ExternalLink size={16} style={{ marginRight: 12 }} />
            Download Invoice
         </Button>
         <Stack direction="row" spacing={1.5} alignItems="center" sx={{ opacity: 0.1 }}>
            <ShieldCheck size={16} />
            <Typography variant="caption" sx={{ fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.25em' }}>End-to-End Encrypted Proof</Typography>
         </Stack>
      </Stack>
      <Box sx={{ py: 10 }} />
    </Container>
  );
}
