import { Box, Typography, Stack, alpha } from '@mui/material';
import { Package, Plus } from 'lucide-react';
import GlassCard from './ui/GlassCard';
import Button from './ui/Button';
import { formatCurrency } from '../utils/formatters';

export default function ProductCard({ product, onAddToCart, delay = '0s' }) {
  const outOfStock = product.stock <= 0;

  return (
    <GlassCard 
      sx={{ 
        display: 'flex', 
        flexDirection: 'column',
        bgcolor: 'rgba(255,255,255,0.015)',
        borderRadius: '12px !important', 
        overflow: 'hidden !important',
        height: '100% !important',
        transition: 'all 0.3s cubic-bezier(0.165, 0.84, 0.44, 1)',
        '&:hover': {
          transform: 'translateY(-4px)',
          bgcolor: 'rgba(255,255,255,0.03)',
        },
        animation: `spring-in 0.5s ease-out forwards`,
        animationDelay: delay,
        opacity: 0,
        position: 'relative'
      }}
    >
      {/* Visual Workspace - Absolute Square Container */}
      <Box sx={{ p: 1, width: '100%' }}>
        <Box 
          sx={{ 
            width: '100%', 
            paddingBottom: '100% !important', 
            position: 'relative !important',
            height: '0 !important',
            borderRadius: '8px !important',
            overflow: 'hidden !important', 
            bgcolor: '#000', 
            border: '1px solid rgba(255,255,255,0.06)'
          }}
        >
          {product.image_url ? (
            <Box
              component="img"
              src={product.image_url}
              alt={product.name}
              sx={{
                position: 'absolute !important',
                top: '0 !important',
                left: '0 !important',
                width: '100% !important',
                height: '100% !important',
                objectFit: 'cover !important',
                transition: 'transform 0.6s',
                '&:hover': { transform: 'scale(1.08)' }
              }}
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          ) : (
            <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.1 }}>
              <Package size={24} />
            </Box>
          )}

          {/* Pricing Overlay */}
          <Box 
            sx={{ 
              position: 'absolute', 
              bottom: 16, 
              left: 16, 
              px: 2, py: 1, 
              bgcolor: 'rgba(0,0,0,0.6)', 
              backdropFilter: 'blur(10px)', 
              borderRadius: 3,
              border: '1px solid rgba(255,255,255,0.1)'
            }}
          >
            <Typography variant="body2" sx={{ fontWeight: 800, color: '#fff' }}>
              {formatCurrency(product.price)}
            </Typography>
          </Box>
        </Box>

        {/* Status Badges */}
        <Stack spacing={1} sx={{ position: 'absolute', top: 24, right: 24, alignItems: 'flex-end' }}>
          {outOfStock && (
            <Box sx={{ px: 1.5, py: 0.5, bgcolor: alpha('#ff453a', 0.15), border: '1px solid rgba(255,69,58,0.2)', color: '#ff453a', borderRadius: 99, fontSize: 9, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em' }}>
              Sold Out
            </Box>
          )}
          {!outOfStock && product.stock <= 5 && (
            <Box sx={{ px: 1.5, py: 0.5, bgcolor: alpha('#ffd60a', 0.15), border: '1px solid rgba(255,214,10,0.2)', color: '#ffd60a', borderRadius: 99, fontSize: 9, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em' }}>
              Only {product.stock} Left
            </Box>
          )}
        </Stack>
      </Box>

      {/* Narrative Section */}
      <Stack sx={{ p: 2, pt: 0, flexGrow: 1, justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.12em', mb: 0.25, display: 'block', fontSize: 9 }}>
            {product.category}
          </Typography>
          <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 0.25, lineHeight: 1.2, fontSize: { xs: 13, md: 14 }, color: '#fff' }}>
            {product.name}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', lineClamp: 2, display: '-webkit-box', WebkitBoxOrient: 'vertical', overflow: 'hidden', height: 32, fontSize: 11, lineHeight: 1.4 }}>
            {product.description}
          </Typography>
        </Box>

        <Box sx={{ mt: 1.5, pt: 1.5, borderTop: '1px solid rgba(255,255,255,0.04)' }}>
          <Button
            fullWidth
            disabled={outOfStock}
            onClick={() => onAddToCart(product)}
            sx={{ py: 1, borderRadius: 2.5, fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em' }}
          >
            <Plus size={12} style={{ marginRight: 4 }} />
            Add to Bag
          </Button>
        </Box>
      </Stack>
    </GlassCard>
  );
}
