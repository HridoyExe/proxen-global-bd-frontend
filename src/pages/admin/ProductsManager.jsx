import { useState } from 'react';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Plus, Edit2, Trash2, Loader2, X, Image as ImageIcon } from 'lucide-react';
import { useProducts, useCategories, createProduct, updateProduct, deleteProduct } from '../../api/queries';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getImageUrl } from '../../utils/getImageUrl';

export default function ProductsManager() {
  const { data: productsData, isLoading: productsLoading } = useProducts();
  const { data: categories, isLoading: categoriesLoading } = useCategories();
  const queryClient = useQueryClient();
  
  const products = productsData?.results || (Array.isArray(productsData) ? productsData : []);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    price: '',
    description: '',
    category: '',
    is_available: true,
  });
  
  const [imageFiles, setImageFiles] = useState([]);
  const [variants, setVariants] = useState([]);

  const createMutation = useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product created successfully');
      closeModal();
    },
    onError: (error) => toast.error(error.response?.data?.detail || 'Failed to create product'),
  });

  const updateMutation = useMutation({
    mutationFn: updateProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product updated successfully');
      closeModal();
    },
    onError: (error) => toast.error(error.response?.data?.detail || 'Failed to update product'),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product deleted successfully');
    },
    onError: () => toast.error('Failed to delete product'),
  });

  const openModal = (product = null) => {
    if (product) {
      setEditingId(product.id);
      setFormData({
        name: product.name,
        sku: product.sku || '',
        price: product.price,
        description: product.description || '',
        category: product.category,
        is_available: product.is_available,
      });
      setVariants(product.variants || []);
    } else {
      setEditingId(null);
      setFormData({
        name: '',
        sku: '',
        price: '',
        description: '',
        category: categories && categories.length > 0 ? categories[0].id : '',
        is_available: true,
      });
      setVariants([]);
    }
    setImageFiles([]);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFileChange = (e) => {
    setImageFiles(prev => [...prev, ...Array.from(e.target.files)]);
  };

  const removeImageFile = (indexToRemove) => {
    setImageFiles(prev => prev.filter((_, i) => i !== indexToRemove));
  };

  const addVariant = () => {
    setVariants([...variants, { size: '', color: '', stock: 0 }]);
  };

  const removeVariant = (index) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleVariantChange = (index, field, value) => {
    const newVariants = [...variants];
    newVariants[index][field] = value;
    setVariants(newVariants);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const payload = new FormData();
    payload.append('name', formData.name);
    payload.append('price', formData.price);
    payload.append('category', formData.category);
    payload.append('is_available', formData.is_available);
    if (formData.sku) payload.append('sku', formData.sku);
    if (formData.description) payload.append('description', formData.description);
    
    imageFiles.forEach(file => {
        payload.append('uploaded_images', file);
    });

    const expandedVariants = [];
    variants.forEach(v => {
      const sizes = v.size ? v.size.split(/[\s,]+/).filter(Boolean) : [''];
      const colors = v.color ? v.color.split(/[\s,]+/).filter(Boolean) : [''];
      
      sizes.forEach(size => {
        colors.forEach(color => {
          if (size || color || v.stock > 0) {
            expandedVariants.push({
              size: size,
              color: color,
              stock: parseInt(v.stock, 10) || 0
            });
          }
        });
      });
    });

    if (expandedVariants.length > 0) {
        payload.append('variants_data', JSON.stringify(expandedVariants));
    }

    if (editingId) {
      updateMutation.mutate({ id: editingId, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      deleteMutation.mutate(id);
    }
  };

  if (productsLoading || categoriesLoading) return <div className="py-20 flex justify-center"><LoadingSpinner /></div>;

  return (
    <div className="space-y-8 font-['Inter']">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-[var(--color-border)]">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight uppercase font-['Clash_Display'] text-[var(--color-primary)]">Products</h1>
          <p className="text-sm text-[var(--color-secondary)] font-medium tracking-wide mt-1">Manage your catalog, variants, and inventory</p>
        </div>
        <button 
          onClick={() => openModal()} 
          className="bg-[var(--color-primary)] text-[var(--color-background)] px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-[0.15em] hover:opacity-90 transition-colors flex items-center gap-2 shadow-sm"
        >
          <Plus size={16} /> Add Product
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:hidden">
        {products?.map((prod) => (
          <div 
            key={prod.id} 
            className="bg-[var(--color-surface-card)] rounded-2xl border border-[var(--color-border)] p-4 flex flex-col gap-4 shadow-sm"
          >
            <div className="flex gap-4">
              <div className="w-16 h-16 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden flex items-center justify-center flex-shrink-0 relative">
                {prod.image || (prod.images && prod.images.length > 0) ? (
                  <>
                    <img src={getImageUrl(prod.image || prod.images[0].image)} alt={prod.name} className="w-full h-full object-cover" />
                    {prod.images?.length > 1 && (
                      <div className="absolute bottom-0 right-0 bg-black/70 text-white text-[9px] font-bold px-1.5 py-0.5 tracking-wider">
                        +{prod.images.length - (prod.image ? 0 : 1)}
                      </div>
                    )}
                  </>
                ) : (
                  <ImageIcon size={20} className="text-[var(--color-secondary)]/50" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] text-[var(--color-secondary)] font-semibold uppercase tracking-wider">{prod.category_name}</div>
                <h4 className="font-semibold text-sm text-[var(--color-primary)] truncate">{prod.name}</h4>
                <div className="text-[10px] text-[var(--color-secondary)] mt-1 font-mono">SKU: {prod.sku || 'N/A'}</div>
                <div className="text-sm font-semibold text-[var(--color-primary)] mt-1.5">৳ {parseFloat(prod.price).toLocaleString('en-IN')}</div>
              </div>
            </div>
            
            <div className="flex items-center justify-between pt-3 border-t border-[var(--color-border)]">
              <div className="flex flex-wrap gap-2">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-[0.15em] border ${
                  prod.is_available 
                    ? 'bg-[var(--color-surface)] text-[var(--color-primary)] border-[var(--color-border)]' 
                    : 'bg-red-500/10 text-red-500 border-red-500/20'
                }`}>
                  {prod.is_available ? 'In Stock' : 'Out of Stock'}
                </span>
                {prod.variants?.length > 0 && (
                  <span className="bg-[var(--color-surface)] border border-[var(--color-border)] px-2 py-0.5 rounded-md text-[9px] font-semibold text-[var(--color-secondary)]">
                    {prod.variants.length} Options
                  </span>
                )}
              </div>
              
              <div className="flex gap-2">
                <button 
                  onClick={() => openModal(prod)} 
                  className="p-2.5 text-[var(--color-secondary)] hover:text-[var(--color-primary)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-card)] border border-[var(--color-border)] rounded-xl transition-all"
                  title="Edit"
                >
                  <Edit2 size={16} />
                </button>
                <button 
                  onClick={() => handleDelete(prod.id)} 
                  className="p-2.5 text-[var(--color-secondary)] hover:text-red-500 bg-[var(--color-surface)] hover:bg-red-500/10 border border-[var(--color-border)] hover:border-red-500/20 rounded-xl transition-all"
                  disabled={deleteMutation.isPending}
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {(!products || products.length === 0) && (
          <div className="text-center py-16 text-sm text-[var(--color-secondary)] font-medium bg-[var(--color-surface-card)] border border-[var(--color-border)] rounded-2xl shadow-sm">
            No products found. Add your first product.
          </div>
        )}
      </div>

      <div className="hidden sm:block bg-[var(--color-surface-card)] rounded-2xl border border-[var(--color-border)] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--color-surface)] border-b border-[var(--color-border)]">
                <th className="px-4 py-3 sm:px-6 sm:py-4 text-xs font-semibold text-[var(--color-secondary)] uppercase tracking-widest">Product</th>
                <th className="px-4 py-3 sm:px-6 sm:py-4 text-xs font-semibold text-[var(--color-secondary)] uppercase tracking-widest hidden md:table-cell">Category</th>
                <th className="px-4 py-3 sm:px-6 sm:py-4 text-xs font-semibold text-[var(--color-secondary)] uppercase tracking-widest">Price</th>
                <th className="px-4 py-3 sm:px-6 sm:py-4 text-xs font-semibold text-[var(--color-secondary)] uppercase tracking-widest hidden sm:table-cell">Variants</th>
                <th className="px-4 py-3 sm:px-6 sm:py-4 text-xs font-semibold text-[var(--color-secondary)] uppercase tracking-widest hidden sm:table-cell">Status</th>
                <th className="px-4 py-3 sm:px-6 sm:py-4 text-xs font-semibold text-[var(--color-secondary)] uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {products?.map((prod) => (
                <tr key={prod.id} className="hover:bg-[var(--color-surface)]/50 transition-colors group">
                  <td className="px-4 py-3.5 sm:px-6 sm:py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden flex items-center justify-center flex-shrink-0 relative">
                        {prod.image || (prod.images && prod.images.length > 0) ? (
                          <>
                            <img src={getImageUrl(prod.image || prod.images[0].image)} alt={prod.name} className="w-full h-full object-cover" />
                            {prod.images?.length > 1 && (
                               <div className="absolute bottom-0 right-0 bg-black/70 text-white text-[9px] font-bold px-1.5 py-0.5 tracking-wider">
                                   +{prod.images.length - (prod.image ? 0 : 1)}
                               </div>
                            )}
                          </>
                        ) : (
                          <ImageIcon size={20} className="text-[var(--color-secondary)]/50" />
                        )}
                      </div>
                      <div>
                        <div className="font-semibold text-sm text-[var(--color-primary)]">{prod.name}</div>
                        <div className="text-[10px] text-[var(--color-secondary)] uppercase tracking-widest mt-1">SKU: {prod.sku || 'N/A'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 sm:px-6 sm:py-5 text-sm font-medium text-[var(--color-secondary)] hidden md:table-cell">{prod.category_name}</td>
                  <td className="px-4 py-3.5 sm:px-6 sm:py-5 text-sm font-semibold text-[var(--color-primary)]">৳ {parseFloat(prod.price).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3.5 sm:px-6 sm:py-5 text-sm text-[var(--color-secondary)] hidden sm:table-cell">
                      {prod.variants?.length > 0 ? (
                          <span className="bg-[var(--color-surface)] border border-[var(--color-border)] px-2.5 py-1 rounded-md text-xs font-semibold">{prod.variants.length} Options</span>
                      ) : (
                          <span className="text-[var(--color-secondary)]/50 text-xs italic">None</span>
                      )}
                  </td>
                  <td className="px-4 py-3.5 sm:px-6 sm:py-5 hidden sm:table-cell">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.15em] border ${
                      prod.is_available 
                        ? 'bg-[var(--color-surface)] text-[var(--color-primary)] border-[var(--color-border)]' 
                        : 'bg-red-500/10 text-red-500 border-red-500/20'
                    }`}>
                      {prod.is_available ? 'In Stock' : 'Out of Stock'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 sm:px-6 sm:py-5 text-right">
                    <div className="flex justify-end gap-3 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => openModal(prod)} 
                        className="p-2 text-[var(--color-secondary)] hover:text-[var(--color-primary)] bg-[var(--color-surface-card)] hover:bg-[var(--color-surface)] border border-transparent hover:border-[var(--color-border)] rounded-lg transition-all"
                        title="Edit"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(prod.id)} 
                        className="p-2 text-[var(--color-secondary)] hover:text-red-500 bg-[var(--color-surface-card)] hover:bg-red-500/10 border border-transparent hover:border-red-500/20 rounded-lg transition-all"
                        disabled={deleteMutation.isPending}
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {(!products || products.length === 0) && (
                <tr>
                  <td colSpan="6" className="text-center py-16 text-sm text-[var(--color-secondary)] font-medium tracking-wide">
                    No products found. Add your first product.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-md">
          <div className="bg-[var(--color-surface-card)] w-full max-w-2xl h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300 font-['Inter']">
            
            <div className="flex items-center justify-between p-6 sm:p-8 border-b border-[var(--color-border)] bg-[var(--color-surface-card)]">
              <div>
                <h3 className="font-semibold text-2xl tracking-tight font-['Clash_Display'] text-[var(--color-primary)]">
                  {editingId ? 'Edit Product' : 'New Product'}
                </h3>
                <p className="text-xs font-medium text-[var(--color-secondary)] tracking-wide mt-2">Fill in the details below to update the catalog</p>
              </div>
              <button onClick={closeModal} className="w-10 h-10 flex items-center justify-center rounded-full bg-[var(--color-surface)] text-[var(--color-secondary)] hover:bg-[var(--color-border)] hover:text-[var(--color-primary)] transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 sm:p-8 bg-[var(--color-surface-card)]" data-lenis-prevent="true">
              <form id="product-form" onSubmit={handleSubmit} className="space-y-10">
                
                <div className="space-y-6">
                  <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-primary)] border-b border-[var(--color-border)] pb-3">Basic Info</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-[var(--color-secondary)] uppercase tracking-[0.15em]">Name</label>
                      <input type="text" name="name" value={formData.name} onChange={handleInputChange} className="w-full px-4 py-3.5 bg-[var(--color-surface)] border border-transparent rounded-xl text-sm focus:outline-none focus:border-[var(--color-primary)] focus:bg-[var(--color-surface-card)] focus:ring-1 focus:ring-[var(--color-primary)] transition-all placeholder:text-[var(--color-secondary)]/50 text-[var(--color-primary)]" required />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-[var(--color-secondary)] uppercase tracking-[0.15em]">Category</label>
                      <select name="category" value={formData.category} onChange={handleInputChange} className="w-full px-4 py-3.5 bg-[var(--color-surface)] border border-transparent rounded-xl text-sm focus:outline-none focus:border-[var(--color-primary)] focus:bg-[var(--color-surface-card)] focus:ring-1 focus:ring-[var(--color-primary)] transition-all appearance-none text-[var(--color-primary)]" required>
                        <option value="" disabled className="text-[var(--color-secondary)]">Select category</option>
                        {categories?.map(cat => (
                          <option key={cat.id} value={cat.id} className="text-[var(--color-primary)] bg-[var(--color-surface-card)]">{cat.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-[var(--color-secondary)] uppercase tracking-[0.15em]">Price (৳)</label>
                      <input type="number" step="0.01" name="price" value={formData.price} onChange={handleInputChange} className="w-full px-4 py-3.5 bg-[var(--color-surface)] border border-transparent rounded-xl text-sm focus:outline-none focus:border-[var(--color-primary)] focus:bg-[var(--color-surface-card)] focus:ring-1 focus:ring-[var(--color-primary)] transition-all placeholder:text-[var(--color-secondary)]/50 text-[var(--color-primary)]" required />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-[var(--color-secondary)] uppercase tracking-[0.15em]">SKU</label>
                      <input type="text" name="sku" value={formData.sku} onChange={handleInputChange} className="w-full px-4 py-3.5 bg-[var(--color-surface)] border border-transparent rounded-xl text-sm focus:outline-none focus:border-[var(--color-primary)] focus:bg-[var(--color-surface-card)] focus:ring-1 focus:ring-[var(--color-primary)] transition-all placeholder:text-[var(--color-secondary)]/50 text-[var(--color-primary)]" />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-[10px] font-bold text-[var(--color-secondary)] uppercase tracking-[0.15em]">Description</label>
                      <textarea name="description" value={formData.description} onChange={handleInputChange} className="w-full px-4 py-3.5 bg-[var(--color-surface)] border border-transparent rounded-xl text-sm focus:outline-none focus:border-[var(--color-primary)] focus:bg-[var(--color-surface-card)] focus:ring-1 focus:ring-[var(--color-primary)] transition-all h-28 resize-y placeholder:text-[var(--color-secondary)]/50 text-[var(--color-primary)]"></textarea>
                    </div>
                  </div>
                </div>

                <div className="space-y-6 pt-2">
                  <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-primary)] border-b border-[var(--color-border)] pb-3">Media & Gallery</h4>
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold text-[var(--color-secondary)] uppercase tracking-[0.15em] block">Product Images (Select Multiple)</label>
                    <div className="relative border-2 border-dashed border-[var(--color-border)] rounded-2xl p-10 hover:bg-[var(--color-surface)] hover:border-[var(--color-primary)] transition-all text-center">
                       <input 
                         type="file" 
                         accept="image/*" 
                         multiple
                         onChange={handleFileChange} 
                         className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                       />
                       <ImageIcon size={36} className="mx-auto text-[var(--color-secondary)] mb-4" />
                       <div className="text-sm font-semibold text-[var(--color-primary)]">Click or drag images here</div>
                       <div className="text-xs text-[var(--color-secondary)] mt-2">You can select multiple files</div>
                    </div>
                    {imageFiles.length > 0 && (
                        <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
                            {imageFiles.map((file, i) => (
                                <div key={i} className="text-xs font-medium bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-primary)] px-4 py-2 rounded-full whitespace-nowrap flex items-center gap-3">
                                    {file.name.substring(0, 15)}...
                                    <button type="button" onClick={() => removeImageFile(i)} className="text-[var(--color-secondary)] hover:text-red-500 transition-colors">
                                        <X size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                  </div>
                </div>

                <div className="space-y-6 pt-2">
                  <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                      <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-primary)]">Variant Builder</h4>
                      <button type="button" onClick={addVariant} className="text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--color-primary)] hover:text-[var(--color-secondary)] transition-colors flex items-center gap-2">
                          <Plus size={14} /> Add Variant
                      </button>
                  </div>
                  
                  {variants.length === 0 ? (
                      <div className="text-sm text-[var(--color-secondary)] text-center py-10 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl border-dashed">
                          No variants added. Click "Add Variant" to add sizes, colors, and stock.
                      </div>
                  ) : (
                      <div className="space-y-4">
                          {variants.map((v, index) => (
                              <div key={index} className="grid grid-cols-2 sm:grid-cols-12 gap-4 items-end bg-[var(--color-surface)] p-5 rounded-2xl border border-[var(--color-border)] relative group">
                                  <div className="col-span-2 sm:col-span-4 space-y-2">
                                      <label className="text-[10px] font-bold text-[var(--color-secondary)] uppercase tracking-[0.15em]">Size</label>
                                      <input type="text" value={v.size} placeholder="e.g. XL, 42" onChange={(e) => handleVariantChange(index, 'size', e.target.value)} className="w-full px-4 py-3 bg-[var(--color-surface-card)] border border-transparent rounded-xl text-sm focus:outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] transition-all text-[var(--color-primary)]" />
                                  </div>
                                  <div className="col-span-2 sm:col-span-4 space-y-2">
                                      <label className="text-[10px] font-bold text-[var(--color-secondary)] uppercase tracking-[0.15em]">Color</label>
                                      <input type="text" value={v.color} placeholder="e.g. Red, Blue" onChange={(e) => handleVariantChange(index, 'color', e.target.value)} className="w-full px-4 py-3 bg-[var(--color-surface-card)] border border-transparent rounded-xl text-sm focus:outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] transition-all text-[var(--color-primary)]" />
                                  </div>
                                  <div className="col-span-1 sm:col-span-2 space-y-2">
                                      <label className="text-[10px] font-bold text-[var(--color-secondary)] uppercase tracking-[0.15em]">Stock</label>
                                      <input type="number" min="0" value={v.stock} onChange={(e) => handleVariantChange(index, 'stock', e.target.value)} className="w-full px-4 py-3 bg-[var(--color-surface-card)] border border-transparent rounded-xl text-sm focus:outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] transition-all text-[var(--color-primary)]" />
                                  </div>
                                  <button type="button" onClick={() => removeVariant(index)} className="col-span-1 sm:col-span-2 h-[46px] w-full flex items-center justify-center rounded-xl bg-[var(--color-surface-card)] text-[var(--color-secondary)] hover:bg-red-500/10 hover:text-red-500 border border-[var(--color-border)] sm:border-transparent hover:border-red-500/20 transition-colors" title="Remove variant">
                                      <Trash2 size={18} />
                                  </button>
                              </div>
                          ))}
                      </div>
                  )}
                </div>

                <div className="pt-6 border-t border-[var(--color-border)]">
                    <label className="flex items-center gap-4 cursor-pointer group w-max">
                        <div className="relative flex items-center">
                        <input type="checkbox" name="is_available" checked={formData.is_available} onChange={handleInputChange} className="peer appearance-none w-6 h-6 border-2 border-[var(--color-border)] bg-[var(--color-surface)] rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 checked:bg-[var(--color-primary)] checked:border-[var(--color-primary)] transition-all" />
                        <svg className="absolute w-3.5 h-3.5 text-[var(--color-background)] left-1.5 pointer-events-none opacity-0 peer-checked:opacity-100" viewBox="0 0 14 10" fill="none">
                            <path d="M1 5L4.5 8.5L13 1" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        </div>
                        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-primary)] transition-colors group-hover:opacity-80">
                        Product is available for sale
                        </span>
                    </label>
                </div>

              </form>
            </div>

            <div className="p-6 sm:p-8 bg-[var(--color-surface-card)] border-t border-[var(--color-border)] flex gap-4">
              <button type="button" onClick={closeModal} className="px-6 py-4 bg-[var(--color-surface)] text-[var(--color-primary)] rounded-xl text-xs font-bold uppercase tracking-[0.15em] hover:bg-[var(--color-border)] transition-colors w-1/3">
                Cancel
              </button>
              <button 
                type="submit" 
                form="product-form"
                className="flex-1 px-6 py-4 bg-[var(--color-primary)] text-[var(--color-background)] rounded-xl text-xs font-bold uppercase tracking-[0.15em] hover:opacity-90 transition-colors shadow-lg flex items-center justify-center gap-3"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {createMutation.isPending || updateMutation.isPending ? <Loader2 className="animate-spin" size={16} /> : null}
                {createMutation.isPending || updateMutation.isPending ? 'Saving...' : 'Save Product'}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
