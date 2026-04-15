import { useState, useEffect } from 'react';
import { 
  Container, Box, Typography, Stack, TextField, IconButton, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Dialog, DialogTitle, DialogContent, DialogActions, 
  Select, MenuItem, InputLabel, FormControl, Avatar, Tooltip, alpha
} from '@mui/material';
import { 
  getProducts, 
  createProduct, 
  updateProduct, 
  deleteProduct 
} from '../../api/productsAPI';
import { useToast } from '../../components/ui/Toast';
import { formatCurrency, truncateId } from '../../utils/formatters';
import GlassCard from '../../components/ui/GlassCard';
import Button from '../../components/ui/Button';
import { PageLoader } from '../../components/ui/Loader';
import { 
  Plus, Edit2, Trash2, Search, Package, 
  Save, X, Check, Filter, Image as ImageIcon
} from 'lucide-react';

export default function ManageProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { addToast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    category: 'Accessories',
    image_url: '',
    is_active: true,
  });

  const fetchProducts = async () => {
    try {
      const res = await getProducts();
      setProducts(res.data);
    } catch (err) {
      addToast('Failed to load catalog', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleOpenModal = (product = null) => {
    if (product) {
      setEditing(product.id);
      setFormData({
        name: product.name,
        description: product.description,
        price: product.price,
        stock: product.stock,
        category: product.category,
        image_url: product.image_url,
        is_active: product.is_active,
      });
    } else {
      setEditing(null);
      setFormData({
        name: '',
        description: '',
        price: '',
        stock: '',
        category: 'Accessories',
        image_url: '',
        is_active: true,
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    try {
      if (editing) {
        await updateProduct(editing, formData);
        addToast('Inventory updated', 'success');
      } else {
        await createProduct(formData);
        addToast('Product added to catalog', 'success');
      }
      setIsModalOpen(false);
      fetchProducts();
    } catch (err) {
      addToast('Operation failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product from catalog?')) return;
    try {
      await deleteProduct(id);
      addToast('Product removed', 'info');
      fetchProducts();
    } catch (err) {
      addToast('Removal failed', 'error');
    }
  };

  const handleToggleActive = async (product) => {
    try {
       await updateProduct(product.id, { ...product, is_active: !product.is_active });
       fetchProducts();
    } catch (err) {
       addToast('State update failed', 'error');
    }
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return <PageLoader />;

  return (
    <Container maxWidth="xl" sx={{ py: 6 }}>
      <Box sx={{ mb: 10, display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, justifyContent: 'space-between', alignItems: { lg: 'center' }, gap: 4 }}>
        <Box>
          <Typography variant="h2" sx={{ mb: 1 }}>Inventory.</Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary' }}>Detailed catalogue management and stock oversight</Typography>
        </Box>

        <Stack direction="row" spacing={2} sx={{ width: { xs: '100%', lg: 'auto' } }}>
          <TextField
            placeholder="Find in catalogue..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ width: { xs: '100%', sm: 320 } }}
            InputProps={{
              startAdornment: (
                <Search size={18} style={{ color: 'rgba(255,255,255,0.2)', marginRight: 12 }} />
              ),
            }}
          />
          <Button onClick={() => handleOpenModal()} sx={{ py: 1.5, px: 4, borderRadius: 99 }}>
            <Plus size={20} style={{ marginRight: 8 }} />
            Add Product
          </Button>
        </Stack>
      </Box>

      <GlassCard sx={{ overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                {['Product Item', 'Category', 'Price', 'Availability', 'Visibility', 'Actions'].map((h) => (
                  <TableCell key={h} align={h === 'Actions' ? 'right' : 'left'} sx={{ border: 'none', py: 4, px: 4, color: 'rgba(255,255,255,0.3)', fontWeight: 800, textTransform: 'uppercase', fontSize: 11, letterSpacing: '0.15em' }}>
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredProducts.map((p) => (
                <TableRow 
                  key={p.id}
                  sx={{ 
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' },
                    borderBottom: '1px solid rgba(255,255,255,0.03)',
                    transition: 'background 0.2s'
                  }}
                >
                  <TableCell sx={{ border: 'none', py: 4, px: 4 }}>
                    <Stack direction="row" spacing={3} alignItems="center">
                      <Avatar 
                        src={p.image_url} 
                        variant="rounded" 
                        sx={{ 
                          width: 64, 
                          height: 64, 
                          bgcolor: 'rgba(255,255,255,0.02)',
                          border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: 4
                        }}
                      >
                        <Package size={24} style={{ opacity: 0.1 }} />
                      </Avatar>
                      <Box>
                        <Typography variant="body1" sx={{ fontWeight: 800 }}>{p.name}</Typography>
                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.2)', fontWeight: 600, fontFamily: 'monospace' }}>
                          #{truncateId(p.id)}
                        </Typography>
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell sx={{ border: 'none', py: 4, px: 4 }}>
                    <Box sx={{ px: 2, py: 0.5, bgcolor: 'rgba(255,255,255,0.04)', borderRadius: 99, display: 'inline-block', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em' }}>
                        {p.category}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell sx={{ border: 'none', py: 4, px: 4, fontWeight: 800, fontSize: 16 }}>
                    {formatCurrency(p.price)}
                  </TableCell>
                  <TableCell sx={{ border: 'none', py: 4, px: 4 }}>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: p.stock <= 5 ? 'error.main' : 'success.main', boxShadow: `0 0 12px ${p.stock <= 5 ? 'rgba(255,69,58,0.5)' : 'rgba(48,209,88,0.4)'}` }} />
                      <Typography variant="body2" sx={{ fontWeight: 800, color: p.stock <= 5 ? 'error.main' : 'rgba(255,255,255,0.4)' }}>
                        {p.stock} units
                      </Typography>
                    </Stack>
                  </TableCell>
                  <TableCell sx={{ border: 'none', py: 4, px: 4 }}>
                    <Button
                      variant="secondary"
                      onClick={() => handleToggleActive(p)}
                      sx={{ 
                        px: 3, py: 1, borderRadius: 99, fontSize: 11,
                        bgcolor: p.is_active ? 'rgba(48, 209, 88, 0.1)' : 'rgba(255, 255, 255, 0.05)',
                        color: p.is_active ? 'success.main' : 'rgba(255,255,255,0.3)',
                        borderColor: p.is_active ? 'rgba(48, 209, 88, 0.2)' : 'rgba(255, 255, 255, 0.1)',
                        '&:hover': { bgcolor: p.is_active ? 'rgba(48, 209, 88, 0.2)' : 'rgba(255, 255, 255, 0.1)' }
                      }}
                    >
                      <Stack direction="row" spacing={1} alignItems="center">
                        {p.is_active ? <Check size={14} /> : <X size={14} />}
                        <span>{p.is_active ? 'Visible' : 'Hidden'}</span>
                      </Stack>
                    </Button>
                  </TableCell>
                  <TableCell sx={{ border: 'none', py: 4, px: 4 }} align="right">
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <Tooltip title="Edit Product">
                        <IconButton onClick={() => handleOpenModal(p)} sx={{ color: 'rgba(255,255,255,0.4)', '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.05)' } }}>
                          <Edit2 size={18} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete Product">
                        <IconButton onClick={() => handleDelete(p.id)} sx={{ color: 'rgba(255,255,255,0.2)', '&:hover': { color: 'error.main', bgcolor: 'rgba(255,69,58,0.05)' } }}>
                          <Trash2 size={18} />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </GlassCard>

      {/* Entry Dialog */}
      <Dialog 
        open={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        PaperProps={{
          sx: {
            width: '100%',
            maxWidth: 640,
            bgcolor: 'rgba(15, 15, 15, 0.95)',
            backdropFilter: 'blur(40px)',
            borderRadius: 8,
            p: 2,
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }
        }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>{editing ? 'Edit Entry.' : 'New Entry.'}</Typography>
          <IconButton onClick={() => setIsModalOpen(false)} sx={{ color: 'rgba(255,255,255,0.2)' }}>
            <X size={24} />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={4} sx={{ mt: 2 }}>
            <TextField
              fullWidth
              label="Product Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. iPhone 16 Pro Max"
            />
            
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Detail Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Enter high-fidelity product specifications..."
            />

            <Stack direction="row" spacing={3}>
              <TextField
                fullWidth
                label="Valuation (INR)"
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              />
              <TextField
                fullWidth
                label="Inventory Stock"
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
              />
            </Stack>

            <Stack direction="row" spacing={3}>
              <FormControl fullWidth>
                <InputLabel sx={{ fontWeight: 800, color: 'rgba(255,255,255,0.3)' }}>Category</InputLabel>
                <Select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  label="Category"
                  sx={{ borderRadius: 4 }}
                >
                  {['Smartphones', 'Laptops', 'Audio', 'Wearables', 'Accessories'].map(c => (
                    <MenuItem key={c} value={c}>{c}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                fullWidth
                label="Asset URL"
                value={formData.image_url}
                onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                placeholder="Image link"
              />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button variant="secondary" onClick={() => setIsModalOpen(false)} sx={{ mr: 2 }}>Cancel</Button>
          <Button onClick={handleSubmit} sx={{ px: 6, py: 1.5 }}>
            <Save size={18} style={{ marginRight: 8 }} />
            {editing ? 'Update Entry' : 'Create Entry'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
