import { useState, useEffect } from 'react';
import { 
  Container, Box, Typography, Grid, Stack, TextField, 
  IconButton, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, alpha, InputAdornment, Divider, useTheme
} from '@mui/material';
import { 
  getOrders, 
  updateOrderStatus, 
  getOrderWithHistory 
} from '../../api/ordersAPI';
import { useToast } from '../../components/ui/Toast';
import { formatCurrency, formatDate, truncateId } from '../../utils/formatters';
import GlassCard from '../../components/ui/GlassCard';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { PageLoader } from '../../components/ui/Loader';
import { 
  ChevronRight, ArrowRight, User, Calendar, 
  Package, Search, Filter, X, CreditCard
} from 'lucide-react';

const NEXT_STATUS = {
  created: 'confirmed',
  confirmed: 'processing',
  processing: 'shipped',
  shipped: 'delivered',
};

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const { addToast } = useToast();
  const theme = useTheme();

  const fetchOrders = async () => {
    try {
      const res = await getOrders();
      setOrders(res.data);
    } catch (err) {
      addToast('Failed to load orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateStatus = async (orderId, currentStatus) => {
    const next = NEXT_STATUS[currentStatus];
    if (!next) return;
    setUpdating(orderId);
    try {
      await updateOrderStatus(orderId, next);
      addToast(`Order updated to ${next}`, 'success');
      fetchOrders();
      if (selectedOrder?.id === orderId) handleViewDetails(orderId);
    } catch (err) {
      addToast(err.response?.data?.detail || 'Update failed', 'error');
    } finally {
      setUpdating(null);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Cancel this transaction?')) return;
    setUpdating(orderId);
    try {
      await updateOrderStatus(orderId, 'cancelled');
      addToast('Order cancelled', 'info');
      fetchOrders();
    } catch (err) {
      addToast('Cancellation failed', 'error');
    } finally {
      setUpdating(null);
    }
  };

  const handleViewDetails = async (orderId) => {
    try {
      const res = await getOrderWithHistory(orderId);
      setSelectedOrder(res.data);
    } catch (err) {
      addToast('Failed to fetch details', 'error');
    }
  };

  const filteredOrders = orders.filter(o => 
    o.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (o.customer_name || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return <PageLoader />;

  return (
    <Container maxWidth="xl" sx={{ py: 6 }}>
      <Box sx={{ mb: 10, display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, justifyContent: 'space-between', alignItems: { lg: 'center' }, gap: 4 }}>
        <Box>
          <Typography variant="h2" sx={{ mb: 1 }}>Marketplace.</Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary' }}>Order fulfillment and customer relationship management</Typography>
        </Box>

        <Stack direction="row" spacing={2} sx={{ width: { xs: '100%', lg: 'auto' } }}>
          <TextField
            placeholder="Search orders..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ width: { xs: '100%', sm: 400 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={18} style={{ color: 'rgba(255,255,255,0.2)' }} />
                </InputAdornment>
              ),
            }}
          />
          <IconButton sx={{ bgcolor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', p: 1.5 }}>
            <Filter size={20} style={{ color: 'rgba(255,255,255,0.4)' }} />
          </IconButton>
        </Stack>
      </Box>

      <Grid container spacing={5}>
        <Grid item xs={12} xl={8}>
          <GlassCard sx={{ overflow: 'hidden' }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    {['Reference', 'Customer', 'Date', 'Amount', 'Status', 'Actions'].map((h) => (
                      <TableCell key={h} sx={{ border: 'none', py: 4, px: 4, color: 'rgba(255,255,255,0.3)', fontWeight: 800, textTransform: 'uppercase', fontSize: 11, letterSpacing: '0.15em' }}>
                        {h}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredOrders.map((order) => (
                    <TableRow 
                      key={order.id}
                      onClick={() => handleViewDetails(order.id)}
                      sx={{ 
                        cursor: 'pointer',
                        bgcolor: selectedOrder?.id === order.id ? 'rgba(255,255,255,0.03)' : 'transparent',
                        '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' },
                        borderBottom: '1px solid rgba(255,255,255,0.03)'
                      }}
                    >
                      <TableCell sx={{ border: 'none', py: 4, px: 4, fontFamily: 'monospace', color: 'rgba(255,255,255,0.4)', fontSize: 13 }}>
                        #{truncateId(order.id)}
                      </TableCell>
                      <TableCell sx={{ border: 'none', py: 4, px: 4, fontWeight: 700, fontSize: 15 }}>
                        {order.customer_name || 'Incognito User'}
                      </TableCell>
                      <TableCell sx={{ border: 'none', py: 4, px: 4, color: 'rgba(255,255,255,0.4)', fontSize: 13 }}>
                        {formatDate(order.created_at)}
                      </TableCell>
                      <TableCell sx={{ border: 'none', py: 4, px: 4, fontWeight: 800, fontSize: 16 }}>
                        {formatCurrency(order.total_amount)}
                      </TableCell>
                      <TableCell sx={{ border: 'none', py: 4, px: 4 }}>
                        <Badge status={order.status} />
                      </TableCell>
                      <TableCell sx={{ border: 'none', py: 4, px: 4 }}>
                        <Stack direction="row" spacing={2} alignItems="center">
                          {NEXT_STATUS[order.status] && (
                            <Button
                              variant="secondary"
                              sx={{ px: 3, py: 1, minWidth: 100, fontSize: 11 }}
                              loading={updating === order.id}
                              onClick={(e) => { e.stopPropagation(); handleUpdateStatus(order.id, order.status); }}
                            >
                              Fulfill
                            </Button>
                          )}
                          <ChevronRight size={18} style={{ opacity: 0.2, transition: 'transform 0.3s', transform: selectedOrder?.id === order.id ? 'rotate(90deg)' : 'none' }} />
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            {filteredOrders.length === 0 && (
              <Box sx={{ py: 12, textAlign: 'center', opacity: 0.2 }}>
                <Package size={64} style={{ marginBottom: 16 }} />
                <Typography variant="body2" sx={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em' }}>No active orders</Typography>
              </Box>
            )}
          </GlassCard>
        </Grid>

        <Grid item xs={12} xl={4}>
          <Box sx={{ position: 'sticky', top: 100 }}>
            {selectedOrder ? (
              <GlassCard sx={{ p: 4 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 6 }}>
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5 }}>Voucher Details</Typography>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'rgba(255,255,255,0.2)', letterSpacing: '0.2em' }}>
                      REF: #{truncateId(selectedOrder.id)}
                    </Typography>
                  </Box>
                  <IconButton onClick={() => setSelectedOrder(null)} sx={{ color: 'rgba(255,255,255,0.2)' }}>
                    <X size={24} />
                  </IconButton>
                </Stack>

                <Stack spacing={6}>
                  <Grid container spacing={3}>
                    <Grid item xs={6}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <User size={14} /> Buyer
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 800 }}>{selectedOrder.customer_name}</Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>{selectedOrder.customer_email}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Calendar size={14} /> Recorded
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 800 }}>{formatDate(selectedOrder.created_at)}</Typography>
                    </Grid>
                  </Grid>

                  <Box>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                      <Package size={14} /> Items ({selectedOrder.items?.length})
                    </Typography>
                    <Stack spacing={3}>
                      {selectedOrder.items?.map((item) => (
                        <Stack key={item.id} direction="row" justifyContent="space-between" alignItems="center">
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 800 }}>{item.product_name}</Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                              {item.quantity} × {formatCurrency(item.unit_price)}
                            </Typography>
                          </Box>
                          <Typography variant="body2" sx={{ fontWeight: 800 }}>{formatCurrency(item.unit_price * item.quantity)}</Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </Box>

                  <Box sx={{ bgcolor: 'rgba(255,255,255,0.04)', borderRadius: 2, p: 4, border: '1px solid rgba(255,255,255,0.05)' }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-end" sx={{ mb: 1 }}>
                      <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Total Net Worth</Typography>
                      <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-0.02em' }}>{formatCurrency(selectedOrder.total_amount)}</Typography>
                    </Stack>
                    <Divider sx={{ my: 3, opacity: 0.05 }} />
                    <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.3em', display: 'block', textAlign: 'center' }}>
                      Payment Verified & Vaulted
                    </Typography>
                  </Box>

                  <Stack spacing={2}>
                    {NEXT_STATUS[selectedOrder.status] && (
                      <Button 
                        fullWidth
                        loading={updating === selectedOrder.id}
                        onClick={() => handleUpdateStatus(selectedOrder.id, selectedOrder.status)}
                        sx={{ py: 2.5, fontSize: 16 }}
                      >
                        Update to {NEXT_STATUS[selectedOrder.status].toUpperCase()}
                        <ArrowRight size={20} style={{ marginLeft: 8 }} />
                      </Button>
                    )}
                    {selectedOrder.status !== 'cancelled' && selectedOrder.status !== 'delivered' && (
                      <Button
                        variant="secondary"
                        color="error"
                        onClick={() => handleCancelOrder(selectedOrder.id)}
                        sx={{ py: 1.5, borderColor: alpha(theme.palette.error.main, 0.2), color: alpha('#fff', 0.4), '&:hover': { color: theme.palette.error.main } }}
                      >
                        Revoke Transaction
                      </Button>
                    )}
                  </Stack>
                </Stack>
              </GlassCard>
            ) : (
              <Box sx={{ 
                height: 500, 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                justifyContent: 'center',
                p: 6,
                bgcolor: 'rgba(255,255,255,0.02)',
                borderRadius: 10,
                border: '2px dashed rgba(255,255,255,0.05)',
                color: 'rgba(255,255,255,0.05)'
              }}>
                <Package size={80} style={{ marginBottom: 24, opacity: 0.3 }} />
                <Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.3em', textAlign: 'center', lineHeight: 2, maxWidth: 200 }}>
                  Select a transaction to inspect details
                </Typography>
              </Box>
            )}
          </Box>
        </Grid>
      </Grid>
    </Container>
  );
}
