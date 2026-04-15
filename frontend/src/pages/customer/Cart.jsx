import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Box, Typography, Grid, Stack, IconButton, Avatar, alpha, Divider } from '@mui/material';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, ShieldCheck } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../components/ui/Toast';
import { createOrder } from '../../api/ordersAPI';
import { generateIdempotencyKey } from '../../utils/idempotency';
import { formatCurrency } from '../../utils/formatters';
import GlassCard from '../../components/ui/GlassCard';
import Button from '../../components/ui/Button';

export default function Cart() {
  const { items, updateQty, removeItem, clearCart, totalAmount } = useCart();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const platformFee = 49;
  const shippingFee = totalAmount > 20000 ? 0 : 499;
  const gstRate = 0.18;
  const subtotal = totalAmount;
  const gst = Math.round(subtotal * gstRate);
  const total = subtotal + gst + platformFee + shippingFee;

  const handlePlaceOrder = async () => {
    if (items.length === 0) return;
    setLoading(true);
    const idempotencyKey = generateIdempotencyKey();
    try {
      const orderItems = items.map((item) => ({ product_id: item.id, quantity: item.quantity }));
      const res = await createOrder({ items: orderItems }, idempotencyKey);
      clearCart();
      addToast('Order confirmed! Accessing tracking portal...', 'success');
      navigate(`/orders/${res.data.id}`);
    } catch (err) {
      addToast(err.response?.data?.detail || 'Checkout failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <Container maxWidth="sm" sx={{ py: 20, textAlign: 'center' }}>
        <Box sx={{
          width: 120,
          height: 120,
          borderRadius: 8,
          bgcolor: 'rgba(255,255,255,0.02)',
          border: '1px solid rgba(255,255,255,0.05)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 5,
          mx: 'auto'
        }} className="animate-spring-in">
          <ShoppingBag size={48} style={{ color: 'rgba(255,255,255,0.1)' }} />
        </Box>
        <Typography variant="h2" sx={{ fontWeight: 800, mb: 2, letterSpacing: '-0.04em' }} className="animate-spring-in">Your Bag is Empty.</Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 600, mb: 6, lineHeight: 1.6 }} className="animate-spring-in">
          Explore our collection and add premium tech items to your shopping bag.
        </Typography>
        <Button onClick={() => navigate('/products')} sx={{ px: 6, py: 1.5 }} className="animate-spring-in">Start Shopping</Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 8 }}>
      <Typography variant="h1" sx={{ fontWeight: 900, mb: 10, letterSpacing: '-0.05em' }} className="animate-spring-in">
        Review your bag.
      </Typography>

      <Grid container spacing={4} alignItems="flex-start" sx={{ flexWrap: { xs: 'wrap', md: 'nowrap' } }}>
        {/* Items List */}
        <Grid item xs={12} md={7} lg={8} sx={{ width: '100%' }}>
          <Stack spacing={6}>
            {items.map((item, i) => (
              <Box
                key={item.id}
                sx={{
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  gap: 4,
                  pb: 4,
                  borderBottom: '1px solid rgba(255,255,255,0.05)'
                }}
                className="animate-spring-in"
              >
                <Avatar
                  src={item.image_url}
                  variant="rounded"
                  sx={{
                    width: 100,
                    height: 100,
                    bgcolor: 'rgba(255,255,255,0.02)',
                    border: '1px solid rgba(255,255,255,0.05)',
                    borderRadius: 6
                  }}
                />

                <Box sx={{ flexGrow: 2 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2 }}>
                    <Box>
                      <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 250, textTransform: 'uppercase', letterSpacing: '0.2em' }}>{item.category}</Typography>
                      <Typography variant="h4" sx={{ fontWeight: 800, mt: 0.5 }}>{item.name}</Typography>
                    </Box>
                    <Typography variant="h5" sx={{ fontWeight: 800 }}>
                      {formatCurrency(item.price * item.quantity)}
                    </Typography>
                  </Stack>

                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 6 }}>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 99, p: 0.5, border: '1px solid rgba(255,255,255,0.05)' }}>
                      <IconButton
                        size="small"
                        onClick={() => updateQty(item.id, item.quantity - 1)}
                        sx={{ color: '#fff', '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}
                      >
                        <Minus size={16} />
                      </IconButton>
                      <Typography sx={{ width: 40, textAlign: 'center', fontWeight: 800 }}>{item.quantity}</Typography>
                      <IconButton
                        size="small"
                        onClick={() => updateQty(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.stock}
                        sx={{ color: '#fff', '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}
                      >
                        <Plus size={16} />
                      </IconButton>
                    </Stack>

                    <Button
                      variant="secondary"
                      onClick={() => removeItem(item.id)}
                      sx={{
                        color: 'error.main',
                        borderColor: alpha('#ff453a', 0.1),
                        bgcolor: alpha('#ff453a', 0.05),
                        '&:hover': { bgcolor: alpha('#ff453a', 0.1) },
                        fontSize: 12, borderRadius: 99, px: 3
                      }}
                    >
                      <Trash2 size={14} style={{ marginRight: 8 }} />
                      Remove
                    </Button>
                  </Stack>
                </Box>
              </Box>
            ))}
          </Stack>
        </Grid>

        {/* Total Summary */}
        <Grid item xs={12} lg={4} sx={{ width: '100%', minWidth: { lg: 360 } }}>
          <GlassCard sx={{ p: 5, position: 'sticky', top: 120, borderRadius: 2 }} className="animate-spring-in">
            <Typography variant="h4" sx={{ fontWeight: 800, mb: 6 }}>Order Summary  : </Typography>

            <Stack spacing={2.5}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography sx={{ color: 'text.secondary', fontWeight: 600 }}>Subtotal  : </Typography>
                <Typography sx={{ fontWeight: 800 }}>{formatCurrency(subtotal)} </Typography>
              </Stack>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography sx={{ color: 'text.secondary', fontWeight: 600 }}>Estimated Tax (18%) : </Typography>
                <Typography sx={{ fontWeight: 800 }}>{formatCurrency(gst)}</Typography>
              </Stack>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography sx={{ color: 'text.secondary', fontWeight: 600 }}>Convenience Fee : </Typography>
                <Typography sx={{ fontWeight: 800 }}>{formatCurrency(platformFee)}</Typography>
              </Stack>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography sx={{ color: 'text.secondary', fontWeight: 600 }}>Shipping : </Typography>
                <Typography sx={{ fontWeight: 800, color: shippingFee === 0 ? 'success.main' : 'text.primary' }}>
                  {shippingFee === 0 ? 'FREE' : formatCurrency(shippingFee)}
                </Typography>
              </Stack>

              <Divider sx={{ my: 2, opacity: 0.1 }} />

              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="h3" sx={{ fontWeight: 900 }}>Total</Typography>
                <Typography variant="h3" sx={{ fontWeight: 900 }}>{formatCurrency(total)}</Typography>
              </Stack>
            </Stack>

            <Button
              loading={loading}
              onClick={handlePlaceOrder}
              sx={{ width: '100%', py: 2, mt: 6, fontSize: 18, borderRadius: 6 }}
            >
              Checkout Now
              <ArrowRight size={20} style={{ marginLeft: 8 }} />
            </Button>

            <Stack direction="row" spacing={1} justifyContent="center" alignItems="center" sx={{ mt: 4, opacity: 0.3 }}>
              <ShieldCheck size={14} />
              <Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em' }}>
                Secure Transaction
              </Typography>
            </Stack>
          </GlassCard>
        </Grid>
      </Grid>
      <Box sx={{ py: 10 }} />
    </Container>
  );
}
