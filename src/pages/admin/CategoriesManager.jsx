import { useState } from 'react';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Plus, Edit2, Trash2, Loader2, X } from 'lucide-react';
import { useCategories, createCategory, updateCategory, deleteCategory } from '../../api/queries';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getImageUrl } from '../../utils/getImageUrl';

export default function CategoriesManager() {
  const { data: categories, isLoading } = useCategories();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [image, setImage] = useState(null);

  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen]);

  const createMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Category created successfully');
      closeModal();
    },
    onError: (error) => toast.error(error.response?.data?.detail || 'Failed to create category'),
  });

  const updateMutation = useMutation({
    mutationFn: updateCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Category updated successfully');
      closeModal();
    },
    onError: (error) => toast.error(error.response?.data?.detail || 'Failed to update category'),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Category deleted successfully');
    },
    onError: () => toast.error('Failed to delete category. It might be used in some products.'),
  });

  const openModal = (category = null) => {
    if (category) {
      setEditingId(category.id);
      setName(category.name);
      setImage(null);
    } else {
      setEditingId(null);
      setName('');
      setImage(null);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setName('');
    setImage(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', name);
    if (image) {
      formData.append('image', image);
    }

    if (editingId) {
      updateMutation.mutate({ id: editingId, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading) return <div className="py-20 flex justify-center"><LoadingSpinner /></div>;

  return (
    <div className="space-y-8 font-['Inter']">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-[var(--color-border)]">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight uppercase font-['Clash_Display'] text-[var(--color-primary)]">Categories</h1>
          <p className="text-sm text-[var(--color-secondary)] font-medium tracking-wide mt-1">Manage your product classifications</p>
        </div>
        <button 
          onClick={() => openModal()} 
          className="bg-[var(--color-primary)] text-[var(--color-background)] px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-[0.15em] hover:opacity-90 transition-colors flex items-center gap-2 shadow-sm"
        >
          <Plus size={16} /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:hidden">
        {categories?.map((cat) => (
          <div 
            key={cat.id} 
            className="bg-[var(--color-surface-card)] rounded-2xl border border-[var(--color-border)] p-4 flex items-center justify-between shadow-sm"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-12 w-12 rounded-xl overflow-hidden bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center shrink-0">
                {cat.image ? (
                  <img src={getImageUrl(cat.image)} alt={cat.name} className="h-full w-full object-cover" />
                ) : (
                  <span className="text-xs text-[var(--color-secondary)] font-medium uppercase">
                    {cat.name.substring(0, 2)}
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <h4 className="font-semibold text-sm text-[var(--color-primary)] truncate">{cat.name}</h4>
                <p className="text-[10px] text-[var(--color-secondary)] uppercase tracking-wider mt-0.5 font-mono">ID: {cat.id}</p>
                <p className="text-[10px] text-[var(--color-secondary)] truncate max-w-[180px] mt-0.5">Slug: {cat.slug}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 ml-3">
              <button 
                onClick={() => openModal(cat)} 
                className="p-2.5 text-[var(--color-secondary)] hover:text-[var(--color-primary)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-card)] border border-[var(--color-border)] rounded-xl transition-colors"
                title="Edit"
              >
                <Edit2 size={16} />
              </button>
              <button 
                onClick={() => handleDelete(cat.id)} 
                className="p-2.5 text-[var(--color-secondary)] hover:text-red-500 bg-[var(--color-surface)] hover:bg-red-500/10 border border-[var(--color-border)] hover:border-red-500/20 rounded-xl transition-colors"
                disabled={deleteMutation.isPending}
                title="Delete"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
        {(!categories || categories.length === 0) && (
          <div className="text-center py-16 text-sm text-[var(--color-secondary)] font-medium bg-[var(--color-surface-card)] border border-[var(--color-border)] rounded-2xl shadow-sm">
            No categories found. Create one to get started.
          </div>
        )}
      </div>

      <div className="hidden sm:block bg-[var(--color-surface-card)] rounded-2xl border border-[var(--color-border)] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--color-surface)] border-b border-[var(--color-border)]">
                <th className="px-4 py-3 sm:px-6 sm:py-4 text-xs font-semibold text-[var(--color-secondary)] uppercase tracking-widest hidden sm:table-cell">ID</th>
                <th className="px-4 py-3 sm:px-6 sm:py-4 text-xs font-semibold text-[var(--color-secondary)] uppercase tracking-widest">Name</th>
                <th className="px-4 py-3 sm:px-6 sm:py-4 text-xs font-semibold text-[var(--color-secondary)] uppercase tracking-widest hidden md:table-cell">Slug</th>
                <th className="px-4 py-3 sm:px-6 sm:py-4 text-xs font-semibold text-[var(--color-secondary)] uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {categories?.map((cat) => (
                <tr key={cat.id} className="hover:bg-[var(--color-surface)]/50 transition-colors group">
                  <td className="px-4 py-3.5 sm:px-6 sm:py-5 text-sm font-medium text-[var(--color-secondary)] hidden sm:table-cell">{cat.id}</td>
                  <td className="px-4 py-3.5 sm:px-6 sm:py-5 text-sm font-semibold text-[var(--color-primary)]">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-lg overflow-hidden bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center shrink-0">
                        {cat.image ? (
                          <img src={getImageUrl(cat.image)} alt={cat.name} className="h-full w-full object-cover" />
                        ) : (
                          <span className="text-xs text-[var(--color-secondary)] font-medium uppercase">{cat.name.substring(0, 2)}</span>
                        )}
                      </div>
                      {cat.name}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 sm:px-6 sm:py-5 text-sm text-[var(--color-secondary)] hidden md:table-cell">{cat.slug}</td>
                  <td className="px-4 py-3.5 sm:px-6 sm:py-5 text-right">
                    <div className="flex justify-end gap-3 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => openModal(cat)} 
                        className="p-2 text-[var(--color-secondary)] hover:text-[var(--color-primary)] bg-[var(--color-surface-card)] hover:bg-[var(--color-surface)] border border-transparent hover:border-[var(--color-border)] rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(cat.id)} 
                        className="p-2 text-[var(--color-secondary)] hover:text-red-500 bg-[var(--color-surface-card)] hover:bg-red-500/10 border border-transparent hover:border-red-500/20 rounded-lg transition-colors"
                        disabled={deleteMutation.isPending}
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {(!categories || categories.length === 0) && (
                <tr>
                  <td colSpan="4" className="text-center py-16 text-sm text-[var(--color-secondary)] font-medium tracking-wide">
                    No categories found. Create one to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-md">
          <div className="bg-[var(--color-surface-card)] rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-300 font-['Inter']">
            
            <div className="flex items-center justify-between p-6 sm:p-8 border-b border-[var(--color-border)]">
              <div>
                <h3 className="font-semibold text-2xl tracking-tight font-['Clash_Display'] text-[var(--color-primary)]">
                  {editingId ? 'Edit Category' : 'New Category'}
                </h3>
                <p className="text-xs font-medium text-[var(--color-secondary)] tracking-wide mt-2">Manage your product taxonomy</p>
              </div>
              <button onClick={closeModal} className="w-10 h-10 flex items-center justify-center rounded-full bg-[var(--color-surface)] text-[var(--color-secondary)] hover:bg-[var(--color-border)] hover:text-[var(--color-primary)] transition-colors">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 sm:p-8">
              <div className="space-y-3 mb-10">
                <label className="text-[10px] font-bold text-[var(--color-secondary)] uppercase tracking-[0.15em]">
                  Category Name
                </label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Electronics"
                  className="w-full px-4 py-4 bg-[var(--color-surface)] border border-transparent rounded-xl text-sm focus:outline-none focus:border-[var(--color-primary)] focus:bg-[var(--color-surface-card)] focus:ring-1 focus:ring-[var(--color-primary)] transition-colors placeholder:text-[var(--color-secondary)]/50 text-[var(--color-primary)]" 
                  required
                />
              </div>

              <div className="space-y-3 mb-10">
                <label className="text-[10px] font-bold text-[var(--color-secondary)] uppercase tracking-[0.15em]">
                  Category Image {editingId && '(Leave empty to keep current)'}
                </label>
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={(e) => setImage(e.target.files[0])}
                  className="w-full px-4 py-3 bg-[var(--color-surface)] border border-transparent rounded-xl text-sm focus:outline-none focus:border-[var(--color-primary)] focus:bg-[var(--color-surface-card)] focus:ring-1 focus:ring-[var(--color-primary)] transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[var(--color-primary)] file:text-[var(--color-background)] hover:file:opacity-90 text-[var(--color-secondary)]" 
                />
              </div>

              <div className="flex gap-4 pt-2">
                <button 
                  type="button" 
                  onClick={closeModal} 
                  className="flex-1 px-4 py-4 bg-[var(--color-surface)] text-[var(--color-primary)] rounded-xl text-xs font-bold uppercase tracking-[0.15em] hover:bg-[var(--color-border)] transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 px-4 py-4 bg-[var(--color-primary)] text-[var(--color-background)] rounded-xl text-xs font-bold uppercase tracking-[0.15em] hover:opacity-90 transition-colors shadow-lg flex items-center justify-center gap-2"
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {createMutation.isPending || updateMutation.isPending ? <Loader2 className="animate-spin" size={16} /> : null}
                  {createMutation.isPending || updateMutation.isPending ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
}
