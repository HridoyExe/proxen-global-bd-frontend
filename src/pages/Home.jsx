import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useProducts, useCategories } from '../api/queries';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { getImageUrl } from '../utils/getImageUrl';
import { Search, ChevronDown, ChevronLeft, ChevronRight, ArrowRight, Sparkles } from 'lucide-react';

const FadeUp = ({ children, delay = 0, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-80px' }}
    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay }}
    className={className}
  >
    {children}
  </motion.div>
);

export default function Home() {
  const location = useLocation();
  const [categoryId, setCategoryId] = useState('All');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('-created_at');
  const [page, setPage] = useState(1);

  const [parallaxPos, setParallaxPos] = useState({ x: 0, y: 0 });

  const { data: categories, isLoading: isCategoriesLoading } = useCategories();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const filter = params.get('filter');
    const filterCat = params.get('filter-cat');

    if (!filter && !filterCat) return;

    setTimeout(() => {
      if (filter) {
        if (filter === 'new-arrivals') {
          setSortOrder('-created_at');
          setCategoryId('All');
          setSearchQuery('');
          setSearchInput('');
        } else if (filter === 'best-sellers') {
          setSortOrder('-price');
          setCategoryId('All');
          setSearchQuery('');
          setSearchInput('');
        } else if (filter === 'all') {
          setCategoryId('All');
          setSearchQuery('');
          setSearchInput('');
        }
        setPage(1);
      } else if (filterCat) {
        if (categories && categories.length > 0) {
          const matchedCat = categories.find(
            c => c.name.toLowerCase() === filterCat.toLowerCase()
          );
          if (matchedCat) {
            setCategoryId(matchedCat.id);
            setSearchQuery('');
            setSearchInput('');
          } else {
            setCategoryId('All');
            setSearchQuery(filterCat);
            setSearchInput(filterCat);
          }
        } else {
          setCategoryId('All');
          setSearchQuery(filterCat);
          setSearchInput(filterCat);
        }
        setPage(1);
      }
    }, 0);

    setTimeout(() => {
      const catalogEl = document.getElementById('catalog');
      if (catalogEl) {
        catalogEl.scrollIntoView({ behavior: 'smooth' });
      }
    }, 150);
  }, [location.search, categories]);
  const { data: productsData, isLoading: isProductsLoading, isError: isProductsError } = useProducts({ 
    categoryId, 
    search: searchQuery, 
    ordering: sortOrder, 
    page 
  });

  const products = productsData?.results || (Array.isArray(productsData) ? productsData : []);
  const hasNext = !!productsData?.next;
  const hasPrevious = !!productsData?.previous;

  const handleSearchSubmit = (e) => { 
    e.preventDefault(); 
    setSearchQuery(searchInput); 
    setPage(1); 
  };
  
  const handleCategorySelect = (id) => { 
    setCategoryId(id); 
    setPage(1); 
  };
  
  const handleSortChange = (e) => { 
    setSortOrder(e.target.value); 
    setPage(1); 
  };

  const handleHeroMouseMove = (e) => {
    const { width, height, left, top } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) - width / 2) / 20;
    const y = ((e.clientY - top) - height / 2) / 20;
    setParallaxPos({ x, y });
  };

  const handleHeroMouseLeave = () => {
    setParallaxPos({ x: 0, y: 0 });
  };

  const categoryFallbackImages = {
    'Jerseys': 'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?auto=format&fit=crop&w=600&q=80',
    'T-Shirts': 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80',
    'Shirts': 'https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=600&q=80',
    'Hoodies': 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80',
    'Accessories': 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?auto=format&fit=crop&w=600&q=80'
  };

  return (
    <div className="w-full bg-[var(--color-background)] min-h-screen overflow-x-hidden">
      <section 
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
        className="relative min-h-[90vh] flex items-center justify-between overflow-hidden px-6 md:px-12 py-20"
      >
        <div className="absolute top-[20%] left-[-10%] w-[45vw] h-[45vw] rounded-full bg-[var(--color-accent)]/5 blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-[10%] right-[-10%] w-[45vw] h-[45vw] rounded-full bg-[var(--color-accent-cyan)]/5 blur-[120px] pointer-events-none"></div>

        <div className="container mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          
          <div className="lg:col-span-6 flex flex-col items-start select-none">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] mb-8 text-[9px] font-black uppercase tracking-[0.25em] text-[var(--color-secondary)]"
            >
              <Sparkles size={10} className="text-[var(--color-accent)]" /> Exclusive Import Collection
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold font-display leading-[0.95] tracking-tight mb-2 text-[var(--color-primary)]"
            >
              Global Textile Trade
            </motion.h1>

            <motion.h2 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold font-display leading-[0.95] tracking-tight mb-8 text-[var(--color-accent)]"
            >
              Seamlessly Delivered
            </motion.h2>

            <motion.p 
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
              className="text-sm md:text-base text-[var(--color-secondary)] mb-12 max-w-lg leading-relaxed font-medium font-sans"
            >
              Premium fabrics and garments sourced, exported, and imported with reliability, quality, and worldwide reach
            </motion.p>
            
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
              onClick={() => document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' })}
              className="relative px-12 py-5 rounded-full bg-[var(--color-primary)] text-[var(--color-background)] border border-[var(--color-primary)] text-xs font-bold uppercase tracking-[0.15em] transition-all duration-300 cursor-pointer shadow-md hover:bg-transparent hover:text-[var(--color-primary)] active:scale-95 group font-ui"
            >
              Explore Collection
            </motion.button>
          </div>

          <div className="lg:col-span-6 flex justify-center items-center relative h-[300px] sm:h-[450px] lg:h-[650px] w-full">
            <div className="absolute w-[300px] h-[300px] rounded-full bg-[var(--color-accent)]/10 blur-[80px] pointer-events-none"></div>
            
            <motion.div
              animate={{ 
                x: parallaxPos.x, 
                y: parallaxPos.y 
              }}
              transition={{ type: "spring", stiffness: 60, damping: 18 }}
              className="relative w-full h-full sm:w-4/5 sm:h-4/5 flex items-center justify-center"
            >
              <div className="hidden sm:block absolute inset-0 rounded-full border border-black/5 animate-[spin_40s_linear_infinite]" />
              <div className="hidden sm:block absolute -inset-8 rounded-full border-2 border-dashed border-black/[0.02] animate-[spin_60s_linear_infinite_reverse]" />

              <motion.img
                src="/images/hero.png"
                alt="Proxen Luxury Object"
                animate={{ y: [0, -18, 0] }}
                transition={{ repeat: Infinity, duration: 5.5, ease: "easeInOut" }}
                className="w-full h-full object-contain filter drop-shadow-[0_20px_50px_rgba(0,0,0,0.05)] select-none pointer-events-none z-10"
              />
            </motion.div>
          </div>

        </div>
      </section>

      <section className="py-6 overflow-hidden bg-[var(--color-surface)] border-y border-[var(--color-border)] relative">
        <div className="flex whitespace-nowrap">
          <motion.div
            animate={{ x: [0, -1000] }}
            transition={{ repeat: Infinity, ease: 'linear', duration: 22 }}
            className="flex gap-16 text-[9px] font-black uppercase tracking-[0.35em] text-[var(--color-secondary)] items-center"
          >
            {['Elevated Tailoring', 'Limited Drops', 'Premium Imports', 'Futuristic Aesthetics', 'Exclusive Stock', 'Secure Checkout'].flatMap((t, idx) => (
              <span key={idx} className="flex items-center gap-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block"></span> 
                {t}
              </span>
            ))}
            {['Elevated Tailoring', 'Limited Drops', 'Premium Imports', 'Futuristic Aesthetics', 'Exclusive Stock', 'Secure Checkout'].flatMap((t, idx) => (
              <span key={`dup-${idx}`} className="flex items-center gap-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block"></span> 
                {t}
              </span>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="py-28 bg-[var(--color-background)] relative">
        <div className="container mx-auto px-6 md:px-12">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
              <span className="text-[9px] font-medium uppercase tracking-[3px] text-[var(--color-accent)] mb-4 block font-ui">THE EDIT</span>
              <h2 className="text-3xl md:text-5xl font-bold text-[var(--color-primary)] font-display tracking-tighter leading-none uppercase">SHOP BY CATEGORY</h2>
            </div>
            <p className="text-xs text-[var(--color-secondary)] max-w-xs font-semibold uppercase tracking-wider">
              Browse our architectural drops classified by item segment.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 md:gap-6">
            {isCategoriesLoading ? (
              Array(5).fill(0).map((_, i) => (
                <div key={i} className="aspect-[3/4] bg-[var(--color-surface)] rounded-2xl animate-pulse border border-[var(--color-border)]"></div>
              ))
            ) : categories && categories.length > 0 ? (
              categories.map((cat) => {
                const thumbUrl = cat.image ? getImageUrl(cat.image) : (cat.thumbnail ? getImageUrl(cat.thumbnail) : categoryFallbackImages[cat.name] || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80');
                
                return (
                  <motion.button
                    key={cat.id}
                    onClick={() => {
                      handleCategorySelect(cat.id);
                      setTimeout(() => document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' }), 100);
                    }}
                    className="group flex flex-col text-left focus:outline-none bg-[var(--color-surface-card)] rounded-2xl border border-[var(--color-border)] p-4 cursor-pointer relative overflow-hidden transition-all duration-500 hover:-translate-y-2 hover:border-[var(--color-accent)] hover:shadow-md"
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-surface)]/90 via-transparent to-transparent z-10" />
                    
                    <div className="aspect-[4/5] w-full overflow-hidden rounded-xl bg-[var(--color-surface)] relative mb-4 z-0">
                      <img
                        src={thumbUrl}
                        alt={cat.name}
                        className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-700 ease-out opacity-95 group-hover:opacity-100"
                      />
                    </div>
                    
                    <div className="relative z-20 flex items-center justify-between w-full px-1">
                      <div>
                        <p className="text-[10px] font-semibold tracking-[0.15em] uppercase text-[var(--color-primary)] group-hover:text-[var(--color-accent)] font-sans transition-colors duration-300">
                          {cat.name}
                        </p>
                        <div className="h-[2px] w-0 group-hover:w-full bg-[var(--color-accent)] transition-all duration-500 mt-2"></div>
                      </div>
                      <ArrowRight size={14} className="text-[var(--color-accent)] transform -translate-x-3 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300" />
                    </div>
                  </motion.button>
                );
              })
            ) : (
              ['Jerseys', 'T-Shirts', 'Shirts', 'Hoodies', 'Accessories'].map((catName) => {
                const thumbUrl = categoryFallbackImages[catName];
                return (
                  <motion.button
                    key={catName}
                    onClick={() => {
                      setSearchInput(catName);
                      setSearchQuery(catName);
                      setTimeout(() => document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' }), 100);
                    }}
                    className="group flex flex-col text-left focus:outline-none bg-[var(--color-surface-card)] rounded-2xl border border-[var(--color-border)] p-4 cursor-pointer relative overflow-hidden transition-all duration-500 hover:-translate-y-2 hover:border-[var(--color-accent)] hover:shadow-md"
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-surface)]/90 via-transparent to-transparent z-10" />
                    
                    <div className="aspect-[4/5] w-full overflow-hidden rounded-xl bg-[var(--color-surface)] relative mb-4 z-0">
                      <img
                        src={thumbUrl}
                        alt={catName}
                        className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-700 ease-out opacity-95 group-hover:opacity-100"
                      />
                    </div>
                    
                    <div className="relative z-20 flex items-center justify-between w-full px-1">
                      <div>
                        <p className="text-[10px] font-semibold tracking-[0.15em] uppercase text-[var(--color-primary)] group-hover:text-[var(--color-accent)] font-sans transition-colors duration-300">
                          {catName}
                        </p>
                        <div className="h-[2px] w-0 group-hover:w-full bg-[var(--color-accent)] transition-all duration-500 mt-2"></div>
                      </div>
                      <ArrowRight size={14} className="text-[var(--color-accent)] transform -translate-x-3 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300" />
                    </div>
                  </motion.button>
                );
              })
            )}
          </div>
        </div>
      </section>

      <section id="catalog" className="py-24 bg-[var(--color-background)] border-t border-[var(--color-border)] relative">
        <div className="container mx-auto px-6 md:px-12">
          
          <FadeUp className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-16 gap-8">
            <div className="max-w-2xl select-none">
              <span className="text-[9px] font-medium uppercase tracking-[3px] text-[var(--color-accent)] mb-4 block font-ui">CATALOG</span>
              <h2 className="text-4xl md:text-5xl font-bold text-[var(--color-primary)] font-display tracking-tighter leading-none mb-4 uppercase">ARCHIVE ITEMS</h2>
              <p className="text-xs text-[var(--color-secondary)] uppercase tracking-wider font-semibold">Strictly structured silhouette. Premium imported luxury gear.</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
              <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-72 group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-secondary)] group-focus-within:text-[var(--color-accent)] transition-colors" size={14} />
                <input
                  type="text" 
                  placeholder="SEARCH ARCHIVE..."
                  value={searchInput} 
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 bg-[var(--color-surface)] rounded-full text-xs font-medium focus:outline-none placeholder:text-[#A0A0A0] placeholder:font-medium border border-[var(--color-border)] focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)] transition-all text-[var(--color-primary)] tracking-[0.1em] font-sans"
                />
              </form>
              <div className="relative bg-[var(--color-surface)] rounded-full px-5 py-3.5 flex-shrink-0 border border-[var(--color-border)] focus-within:border-[var(--color-accent)] transition-all flex items-center w-full sm:w-56 lg:w-auto">
                <select 
                  value={sortOrder} 
                  onChange={handleSortChange}
                  className="appearance-none bg-transparent pr-10 text-[9px] font-black uppercase tracking-[0.2em] text-[var(--color-primary)] focus:outline-none cursor-pointer w-full"
                >
                  <option value="-created_at" className="bg-[var(--color-surface-card)] text-[var(--color-primary)]">Newest Drops</option>
                  <option value="price" className="bg-[var(--color-surface-card)] text-[var(--color-primary)]">Price: Low to High</option>
                  <option value="-price" className="bg-[var(--color-surface-card)] text-[var(--color-primary)]">Price: High to Low</option>
                </select>
                <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--color-secondary)]" size={14} />
              </div>
            </div>
          </FadeUp>

          <FadeUp className="flex items-center gap-3.5 overflow-x-auto hide-scrollbar -mx-6 px-6 sm:mx-0 sm:px-0 flex-nowrap sm:flex-wrap mb-16">
            {[{ id: 'All', name: 'ALL ARCHIVE' }, ...(categories || [])].map((cat, idx) => {
              const isActive = categoryId === cat.id;
              
              const activeClasses = 'bg-[var(--color-primary)] text-[var(--color-background)] border-[var(--color-primary)] shadow-sm';
                
              return (
                <button
                  key={cat.id}
                  onClick={() => handleCategorySelect(cat.id)}
                  className={`px-6 py-3 rounded-full text-[9px] font-black uppercase tracking-[0.2em] transition-all duration-300 border cursor-pointer flex-shrink-0 ${
                    isActive 
                      ? activeClasses 
                      : 'bg-transparent border-[var(--color-border)] text-[var(--color-secondary)] hover:border-[var(--color-secondary)] hover:text-[var(--color-primary)]'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </FadeUp>

          {isProductsLoading ? (
            <div className="py-32 flex justify-center"><LoadingSpinner /></div>
          ) : isProductsError ? (
            <div className="text-center py-20">
              <p className="text-red-400 font-bold uppercase tracking-widest text-xs">Unable to load archive items.</p>
              <button 
                onClick={() => window.location.reload()}
                className="mt-6 px-8 py-3.5 border border-red-500/20 text-red-400 text-[10px] font-bold tracking-widest uppercase hover:bg-red-500 hover:text-white transition-colors"
              >
                Retry Request
              </button>
            </div>
          ) : products.length > 0 ? (
            <>
              <motion.div 
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-40px" }}
                variants={{
                  hidden: { opacity: 0 },
                  show: {
                    opacity: 1,
                    transition: {
                      staggerChildren: 0.15
                    }
                  }
                }}
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-8 gap-y-8 sm:gap-y-16"
              >
                {products.map(product => (
                  <motion.div 
                    key={product.id}
                    variants={{
                      hidden: { opacity: 0, y: 30 },
                      show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } }
                    }}
                  >
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </motion.div>
              {(hasPrevious || hasNext) && (
                <div className="mt-24 flex items-center justify-center gap-6">
                  <button 
                    onClick={() => setPage(p => Math.max(1, p - 1))} 
                    disabled={!hasPrevious}
                    className={`w-14 h-14 rounded-full flex items-center justify-center transition-all border ${
                      hasPrevious 
                        ? 'border-[var(--color-border)] hover:border-[var(--color-accent)] text-[var(--color-primary)] bg-[var(--color-surface)] hover:bg-[var(--color-accent)] hover:text-white cursor-pointer' 
                        : 'border-[var(--color-border)] text-[var(--color-secondary)]/30 cursor-not-allowed bg-transparent'
                    }`}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <span className="text-[10px] font-black tracking-[0.25em] uppercase text-[var(--color-secondary)]">Page {page}</span>
                  <button 
                    onClick={() => setPage(p => p + 1)} 
                    disabled={!hasNext}
                    className={`w-14 h-14 rounded-full flex items-center justify-center transition-all border ${
                      hasNext 
                        ? 'border-[var(--color-border)] hover:border-[var(--color-accent)] text-[var(--color-primary)] bg-[var(--color-surface)] hover:bg-[var(--color-accent)] hover:text-white cursor-pointer' 
                        : 'border-[var(--color-border)] text-[var(--color-secondary)]/30 cursor-not-allowed bg-transparent'
                    }`}
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-32 rounded-3xl bg-[var(--color-surface)] border border-[var(--color-border)]">
              <p className="text-[var(--color-secondary)] uppercase tracking-[0.25em] text-xs font-black mb-6">No products catalogued</p>
              {(searchQuery || categoryId !== 'All') && (
                <button 
                  onClick={() => { setSearchQuery(''); setSearchInput(''); setCategoryId('All'); }}
                  className="px-8 py-3.5 bg-[var(--color-accent)] text-white border border-[var(--color-accent)] hover:bg-black hover:text-white hover:border-black rounded-full text-[9px] font-black uppercase tracking-[0.2em] transition-all cursor-pointer hover:shadow-md"
                >
                  Clear Search Filters
                </button>
              )}
            </div>
          )}
        </div>
      </section>

    </div>
  );
}
