import { useState, useEffect } from 'react';
import { Container, Box, Typography, Grid, Stack, TextField, alpha } from '@mui/material';
import { getProducts } from '../../api/productsAPI';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../components/ui/Toast';
import ProductCard from '../../components/ProductCard';
import { PageLoader } from '../../components/ui/Loader';
import { Search, SlidersHorizontal } from 'lucide-react';
import Button from '../../components/ui/Button';

const CATEGORIES = ['All', 'Smartphones', 'Laptops', 'Audio', 'Wearables', 'Accessories'];

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const { addItem } = useCart();
  const { addToast } = useToast();

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const category = selectedCategory === 'All' ? null : selectedCategory;
      const res = await getProducts(category);
      setProducts(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      addToast('Failed to load products', 'error');
      setProducts([]);
    } finally {
      setTimeout(() => setLoading(false), 400); // Smooth transition
    }
  };

  useEffect(() => {
    fetchProducts();
    const handleScroll = () => setIsScrolled(window.scrollY > 200);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [selectedCategory]);

  const filteredProducts = Array.isArray(products) ? products.filter(p =>
    (p.name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
    (p.description?.toLowerCase() || '').includes(searchQuery.toLowerCase())
  ) : [];

  const handleAddToCart = (product) => {
    addItem(product);
    addToast(`${product.name} added to bag`, 'success');
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Floating Header Search (Apple Spotlight Style) */}
      <Box sx={{
        position: 'fixed',
        top: isScrolled ? 24 : -120,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 1400,
        width: { xs: '92%', md: 640 },
        transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
        opacity: isScrolled ? 1 : 0,
        pointerEvents: isScrolled ? 'auto' : 'none'
      }}>
        <Box className="floating-glass" sx={{ px: 3, py: 1.5, display: 'flex', alignItems: 'center', gap: 2 }}>
          <Search size={20} style={{ color: 'rgba(255,255,255,0.4)' }} />
          <input
            className="input-reset"
            placeholder="Search catalogue..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              background: 'none', border: 'none', color: '#fff', outline: 'none',
              width: '100%', fontSize: 16, fontWeight: 600, fontFamily: 'inherit'
            }}
          />
        </Box>
      </Box>

      {/* Main Header section */}
      <Box sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        pt: 6,
        pb: 8,
        opacity: isScrolled ? 0 : 1,
        transition: 'opacity 0.4s ease'
      }} className="animate-spring-in">
        <Box sx={{ mb: 6, position: 'relative' }}>
          <Box sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 300,
            height: 300,
            background: 'radial-gradient(circle, rgba(41, 151, 255, 0.1) 0%, transparent 70%)',
            filter: 'blur(60px)',
            zIndex: -1
          }} />
          <Typography variant="h1" sx={{
            fontSize: { xs: '3rem', lg: '4.5rem' },
            letterSpacing: '-0.06em',
            fontWeight: 900,
            background: 'linear-gradient(to bottom, #ffffff 30%, rgba(255,255,255,0.3) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            mb: 1
          }}>
            Store.
          </Typography>
          <Typography variant="body1" sx={{
            color: 'text.secondary',
            fontWeight: 800,
            fontSize: { xs: 18, md: 22 },
            textTransform: 'uppercase',
            letterSpacing: '0.4em',
            opacity: 0.6
          }}>
            Ancient Nagari
          </Typography>
        </Box>

        <Box sx={{ width: '100%', maxWidth: 700 }}>
          <TextField
            placeholder="Search our premium collection..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            fullWidth
            sx={{
              '& .MuiOutlinedInput-root': {
                height: 60,
                fontSize: 18,
                bgcolor: 'rgba(255,255,255,0.03)',
                borderRadius: 99,
                px: 3,
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.08)',
                '& fieldset': { border: 'none' },
                '&:hover': { bgcolor: 'rgba(255,255,255,0.05)' },
                '&.Mui-focused': { border: '1px solid rgba(255,255,255,0.15)' }
              }
            }}
            InputProps={{
              startAdornment: (
                <Search size={20} style={{ color: 'rgba(255,255,255,0.2)', marginRight: 12 }} />
              ),
            }}
          />
        </Box>
      </Box>

      {/* Category Chips - Sticky Bar */}
      <Box
        sx={{
          position: 'sticky',
          top: 80,
          zIndex: 20,
          mx: { xs: -4, lg: 0 },
          px: { xs: 4, lg: 0 },
          py: 4,
          mb: 8,
          bgcolor: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(30px)',
          borderBottom: '1px solid rgba(255,255,255,0.03)',
          overflowX: 'auto',
          '&::-webkit-scrollbar': { display: 'none' }
        }}
        className="animate-spring-in"
      >
        <Stack direction="row" spacing={2} alignItems="center">
          <Box sx={{ p: 1.5, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.05)', display: 'flex' }}>
            <SlidersHorizontal size={18} style={{ color: 'rgba(255,255,255,0.4)' }} />
          </Box>
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <Box
                key={cat}
                component="button"
                onClick={() => setSelectedCategory(cat)}
                sx={{
                  px: 4, py: 1.5,
                  borderRadius: 99,
                  fontSize: 14,
                  fontWeight: 800,
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                  transition: 'all 0.4s',
                  bgcolor: active ? '#fff' : 'rgba(255,255,255,0.03)',
                  color: active ? '#000' : 'rgba(255,255,255,0.4)',
                  border: active ? 'none' : '1px solid rgba(255,255,255,0.03)',
                  boxShadow: active ? '0 8px 24px rgba(255,255,255,0.1)' : 'none',
                  transform: active ? 'scale(1.05)' : 'none',
                  '&:hover': {
                    bgcolor: active ? '#fff' : 'rgba(255,255,255,0.1)',
                    color: active ? '#000' : '#fff',
                  }
                }}
              >
                {cat}
              </Box>
            );
          })}
        </Stack>
      </Box>

      {/* Grid */}
      {loading ? (
        <Box sx={{ py: 20, display: 'flex', justifyContent: 'center' }}>
          <PageLoader />
        </Box>
      ) : filteredProducts.length === 0 ? (
        <Box sx={{ py: 20, display: 'flex', flexDirection: 'column', alignItems: 'space-around', textAlign: 'center' }} className="animate-spring-fade">
          <Box sx={{ w: 82, h: 82, borderRadius: '22px', bgcolor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 3 }}>
            <Search size={32} style={{ color: 'rgba(255,255,255,0.1)' }} />
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>No results in {selectedCategory}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>Try different keywords or filters.</Typography>
        </Box>
      ) : (
        <Grid container spacing={2} justifyContent="center">
          {filteredProducts.map((product, i) => (
            <Grid item xs={12} sm={6} md={4} lg={2} key={product.id}>
              <ProductCard
                product={product}
                onAddToCart={handleAddToCart}
                delay={`${0.02 + (i % 12) * 0.015}s`}
              />
            </Grid>
          ))}
        </Grid>
      )}

      <Box sx={{ py: 10 }} />
    </Container>
  );
}
