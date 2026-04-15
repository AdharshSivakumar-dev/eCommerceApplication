import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container, Box, Typography, Grid, Stack, IconButton,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Tooltip as MuiTooltip, alpha
} from '@mui/material';
import {
  ShoppingCart, Loader2, CheckCircle, BarChart3, TrendingUp, ArrowRight
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer,
  Area, AreaChart, CartesianGrid,
} from 'recharts';
import { getOrdersSummary, getRevenue } from '../../api/adminAPI';
import { getOrders } from '../../api/ordersAPI';
import { useWebSocket } from '../../hooks/useWebSocket';
import { useToast } from '../../components/ui/Toast';
import AdminMetricCard from '../../components/AdminMetricCard';
import GlassCard from '../../components/ui/GlassCard';
import Badge from '../../components/ui/Badge';
import { PageLoader } from '../../components/ui/Loader';
import { formatCurrency, formatDate, truncateId } from '../../utils/formatters';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [revenue, setRevenue] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { addToast } = useToast();

  const fetchData = useCallback(async () => {
    try {
      const [sumRes, revRes, ordRes] = await Promise.all([
        getOrdersSummary(),
        getRevenue(),
        getOrders(),
      ]);
      setSummary(sumRes.data);
      setRevenue(revRes.data);
      setRecentOrders(ordRes.data.slice(0, 10));
    } catch (err) {
      addToast('Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  useWebSocket('/ws/admin', (data) => {
    if (data.type === 'status_update') {
      addToast(`Order #${data.order_id.substring(0, 8)} → ${data.new_status}`, 'info');
      fetchData();
    }
  }, true);

  if (loading) return <PageLoader />;

  const statusChartData = summary
    ? Object.entries(summary.by_status).map(([status, count]) => ({
      status: status.charAt(0).toUpperCase() + status.slice(1),
      count,
    }))
    : [];

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <Box sx={{
        bgcolor: 'rgba(0,0,0,0.9)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.1)',
        p: 1.5,
        borderRadius: 2,
        boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
      }}>
        <Typography variant="caption" sx={{ fontWeight: 800, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', display: 'block', mb: 0.5 }}>{label}</Typography>
        <Typography variant="body1" sx={{ fontWeight: 800 }}>
          {payload[0].dataKey === 'amount'
            ? formatCurrency(payload[0].value)
            : payload[0].value}
        </Typography>
      </Box>
    );
  };

  return (
    <Container maxWidth="xl" sx={{ py: 6 }}>
      <Box sx={{ mb: 6 }} className="animate-spring-in">
        <Typography variant="h2" sx={{ mb: 1 }}>
          Dashboard
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 600 }}>
          Real-time performance metrics and marketplace highlights for Nagari.
        </Typography>
      </Box>

      {/* Metric Cards Grid */}
      <Grid container spacing={4} sx={{ mb: 5 , justifyContent: 'space-around' , alignItems: 'center' }}>
        {[
          { label: 'Total Orders', value: summary?.total || 0, icon: ShoppingCart, color: '#2997ff' },
          { label: 'Revenue', value: revenue?.total_revenue || 0, icon: TrendingUp, color: '#30d158', isCurrency: true },
          { label: 'Pending  ', value: summary?.by_status?.processing || 0, icon: Loader2, color: '#ffd60a' },
          { label: 'Completed', value: summary?.by_status?.delivered || 0, icon: CheckCircle, color: '#bf5af2' },
        ].map((m, i) => (
          <Grid item xs={12} sm={6} lg={3} key={i}>
            <AdminMetricCard {...m} />
          </Grid>
        ))}
      </Grid>

      {/* Charts Grid */}
      <Grid container spacing={4} sx={{ mb: 6 }}>
        <Grid item xs={12} lg={6}>
          <GlassCard sx={{ p: 4, height: '100%', width: '640px',margin: '0 20px 0 50px' }}>
            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 5 }}>
              <BarChart3 size={24} style={{ color: '#2997ff' }} />
              <Typography variant="h5" sx={{ fontWeight: 800 }}>Order Volume</Typography>
            </Stack>
            <Box sx={{ height: '100%', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusChartData} margin={{ left: 0, right: 0 }}>
                  <CartesianGrid strokeDasharray="0" stroke="rgba(255,255,255,0.02)" vertical={false} />
                  <XAxis dataKey="status" stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} dy={12} />
                  <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                  <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                  <Bar dataKey="count" fill="#2997ff" radius={[8, 8, 8, 8]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </GlassCard>
        </Grid>

        <Grid item xs={12} lg={6}>
          <GlassCard sx={{ p: 4, height: '100%', width: '640px',margin: '0 20px 0 20px' }}>
            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 5 }}>
              <TrendingUp size={24} style={{ color: '#30d158' }} />
              <Typography variant="h5" sx={{ fontWeight: 800 }}>Monthly Growth</Typography>
            </Stack>
            <Box sx={{ height: 320, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenue?.daily || []} margin={{ left: 0, right: 0 }}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#30d158" stopOpacity={0.15} />
                      <stop offset="100%" stopColor="#30d158" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="0" stroke="rgba(255,255,255,0.02)" vertical={false} />
                  <XAxis
                    dataKey="date"
                    stroke="rgba(255,255,255,0.3)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    dy={12}
                    tickFormatter={(v) => new Date(v).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                  />
                  <YAxis
                    stroke="rgba(255,255,255,0.3)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `₹${v.toLocaleString('en-IN')}`}
                  />
                  <RechartsTooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#30d158"
                    strokeWidth={3}
                    fill="url(#revGrad)"
                    dot={false}
                    activeDot={{ r: 6, fill: '#30d158', stroke: '#000', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </GlassCard>
        </Grid>
      </Grid>

      {/* Latest Transactions */}
      <GlassCard sx={{ p: 4 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 5 }}>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>Latest Transactions</Typography>
          <Box
            onClick={() => navigate('/admin/orders')}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              color: 'primary.main',
              fontWeight: 800,
              fontSize: 13,
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              cursor: 'pointer',
              '&:hover': { textDecoration: 'underline' }
            }}
          >
            View All <ArrowRight size={16} />
          </Box>
        </Stack>

        <TableContainer sx={{ bgcolor: 'transparent', boxShadow: 'none' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                {['Reference ID', 'Customer', 'Placed On', 'Investment', 'Status'].map((h) => (
                  <TableCell key={h} sx={{ border: 'none', color: 'rgba(255,255,255,0.3)', fontWeight: 700, textTransform: 'uppercase', fontSize: 11, letterSpacing: '0.1em' }}>
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {recentOrders.map((order) => (
                <TableRow
                  key={order.id}
                  onClick={() => navigate('/admin/orders')}
                  sx={{
                    cursor: 'pointer',
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' },
                    transition: 'background 0.2s',
                    borderBottom: '1px solid rgba(255,255,255,0.03)'
                  }}
                >
                  <TableCell sx={{ border: 'none', py: 3, fontWeight: 700, fontFamily: 'monospace', color: 'rgba(255,255,255,0.4)' }}>
                    #{truncateId(order.id)}
                  </TableCell>
                  <TableCell sx={{ border: 'none', py: 3, fontWeight: 700 }}>
                    {order.customer_name || 'Anonymous User'}
                  </TableCell>
                  <TableCell sx={{ border: 'none', py: 3, color: 'rgba(255,255,255,0.5)' }}>
                    {formatDate(order.created_at)}
                  </TableCell>
                  <TableCell sx={{ border: 'none', py: 3, fontWeight: 800 }}>
                    {formatCurrency(order.total_amount)}
                  </TableCell>
                  <TableCell sx={{ border: 'none', py: 3 }}>
                    <Badge status={order.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </GlassCard>
    </Container>
  );
}