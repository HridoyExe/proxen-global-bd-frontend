// Reading this as: Minimalist fashion catalog homepage with a luxury hero showcase, category bento list, and frameless product grid.

import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useProducts, useCategories } from '../api/queries';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { getImageUrl } from '../utils/getImageUrl';
import { useThemeStore } from '../store/useThemeStore';
import { Search, ChevronDown, ChevronLeft, ChevronRight, ArrowRight, Sparkles } from 'lucide-react';

const FadeUp = ({ children, delay = 0, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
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
  const theme = useThemeStore((state) => state.theme);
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
    const x = ((e.clientX - left) - width / 2) / 25;
    const y = ((e.clientY - top) - height / 2) / 25;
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

  const formatIndex = (i) => String(i + 1).padStart(2, '0');

  return (
    <div className="w-full bg-[var(--color-background)] min-h-screen overflow-x-hidden relative">
      {/* Architectural Background Grid Lines */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-[0.3]">
        <div className="absolute left-[25%] top-0 bottom-0 border-l border-[var(--color-border)]" />
        <div className="absolute left-[50%] top-0 bottom-0 border-l border-[var(--color-border)]" />
        <div className="absolute left-[75%] top-0 bottom-0 border-l border-[var(--color-border)]" />
      </div>

      {/* 1. Hero Section */}
      <section 
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
        className="relative min-h-[85vh] flex items-center justify-between overflow-hidden px-6 md:px-12 py-16 z-10"
      >
        <div className="absolute top-[20%] left-[-10%] w-[45vw] h-[45vw] rounded-full bg-[var(--color-accent)]/5 blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-[10%] right-[-10%] w-[45vw] h-[45vw] rounded-full bg-[var(--color-accent)]/3 blur-[120px] pointer-events-none"></div>

        <div className="container mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center relative z-10">
          
          <div className="lg:col-span-6 flex flex-col items-start select-none">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] mb-8 text-[8px] font-black uppercase tracking-[0.25em] text-[var(--color-secondary)] font-mono"
            >
              <Sparkles size={9} className="text-[var(--color-accent)] border-none" /> PROXEN GLOBAL BD
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
              className="text-4xl sm:text-6xl lg:text-7xl font-extrabold font-display leading-[0.95] tracking-tighter uppercase mb-6 text-[var(--color-primary)]"
            >
              Global Apparel & <br />
              <span className="text-[var(--color-secondary)]">Textile Sourcing</span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
              className="text-xs sm:text-sm text-[var(--color-secondary)] mb-10 max-w-[45ch] leading-relaxed font-sans font-medium"
            >
              Establishing world-class supply chains for international fashion brands. Engineered quality, verified factories, and global logistics reliability.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
              className="flex flex-wrap gap-4 w-full sm:w-auto"
            >
              <button
                onClick={() => document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-4 rounded-xl bg-[var(--color-primary)] text-[var(--color-background)] hover:bg-[var(--color-accent)] hover:text-white border border-[var(--color-primary)] hover:border-[var(--color-accent)] text-[9px] font-black uppercase tracking-[0.2em] transition-all duration-300 cursor-pointer active:scale-95 flex items-center gap-2.5 font-ui shadow-md"
              >
                Explore Collection <ArrowRight size={12} />
              </button>
              <a
                href="mailto:contract@proxenglobal.com?subject=Supplier Enquiry"
                className="px-8 py-4 rounded-xl bg-transparent text-[var(--color-primary)] border border-[var(--color-border)] hover:border-[var(--color-primary)] text-[9px] font-black uppercase tracking-[0.2em] transition-all duration-300 cursor-pointer active:scale-95 flex items-center gap-2.5 font-ui"
              >
                Become Supplier <ArrowRight size={12} className="rotate-315" />
              </a>
            </motion.div>
          </div>

          <div className="lg:col-span-6 flex justify-center items-center relative h-[300px] sm:h-[400px] lg:h-[500px] w-full">
            <div className="absolute w-[80%] h-[80%] rounded-full bg-[var(--color-accent)]/5 blur-[85px] pointer-events-none"></div>
            
            <motion.div
              animate={{ 
                x: parallaxPos.x, 
                y: parallaxPos.y 
              }}
              transition={{ type: "spring", stiffness: 60, damping: 20 }}
              className="relative w-full h-full sm:w-11/12 sm:h-11/12 flex items-center justify-center bg-[var(--color-surface-card)] rounded-2xl border border-[var(--color-border)] overflow-hidden shadow-2xl"
            >
              <div className="absolute inset-0 bg-gradient-to-tr from-black/30 via-transparent to-transparent z-10" />
              <img
                src={theme === 'light' ? '/images/hero.png' : '/images/hero_dark.png'}
                alt="Proxen Premium Textiles Manufacturing"
                className="w-full h-full object-cover select-none pointer-events-none z-0"
              />
            </motion.div>
          </div>

        </div>
      </section>

      {/* 2. Shop By Category Section */}
      <section className="py-16 relative z-10 border-t border-[var(--color-border)]">
        <div className="container mx-auto px-6 md:px-12">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6 select-none">
            <div>
              <span className="text-[8px] font-black uppercase tracking-[0.25em] text-[var(--color-secondary)] mb-2.5 block">
                Featured Collections
              </span>
              <h2 className="text-3xl md:text-5xl font-bold text-[var(--color-primary)] font-display tracking-tighter leading-none uppercase">
                Shop By Category
              </h2>
            </div>
            <p className="text-xs text-[var(--color-secondary)] max-w-xs font-semibold uppercase tracking-wider">
              Browse our architectural drops classified by item segment.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 lg:gap-5">
            {isCategoriesLoading ? (
              Array(5).fill(0).map((_, i) => (
                <div key={i} className="bg-[var(--color-surface)] rounded-xl animate-pulse border border-[var(--color-border)] aspect-[4/3]"></div>
              ))
            ) : categories && categories.length > 0 ? (
              categories.map((cat, idx) => {
                const thumbUrl = cat.image ? getImageUrl(cat.image) : (cat.thumbnail ? getImageUrl(cat.thumbnail) : categoryFallbackImages[cat.name] || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80');
                
                return (
                  <motion.button
                    key={cat.id}
                    onClick={() => {
                      handleCategorySelect(cat.id);
                      setTimeout(() => document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' }), 100);
                    }}
                    className="group flex flex-col text-left focus:outline-none bg-[var(--color-surface-card)] rounded-xl border border-[var(--color-border)] p-5 cursor-pointer relative overflow-hidden transition-all duration-500 hover:border-white/20 hover:-translate-y-2 hover:shadow-[0_25px_50px_-15px_rgba(0,0,0,0.6)] aspect-[4/3] active:scale-98"
                    style={{ transformStyle: 'preserve-3d', perspective: '1000px' }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/35 to-transparent z-10" />
                    <div className="absolute inset-0 bg-noise opacity-[0.03] pointer-events-none z-15" />
                    <img
                      src={thumbUrl}
                      alt={cat.name}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out z-0 opacity-80"
                    />
                    
                    <div className="relative z-20 mt-auto flex items-end justify-between w-full" style={{ transform: 'translateZ(30px)' }}>
                      <div className="flex flex-col">
                        <span className="text-[7px] font-bold tracking-[0.3em] text-zinc-400 uppercase mb-1.5 font-mono block">
                          {formatIndex(idx)} / ARCHIVE
                        </span>
                        <h3 className="text-sm sm:text-base font-medium font-display tracking-[0.1em] uppercase text-white leading-tight">
                          {cat.name}
                        </h3>
                        <span className="text-[6px] font-bold tracking-[0.2em] text-white/60 uppercase mt-2.5 block opacity-0 group-hover:opacity-100 transform translate-y-1 group-hover:translate-y-0 transition-all duration-300 font-mono">
                          EXPLORE &rarr;
                        </span>
                      </div>
                      <div className="w-7 h-7 rounded-full bg-white/5 backdrop-blur-sm flex items-center justify-center border border-white/10 group-hover:bg-white group-hover:text-black group-hover:scale-105 transition-all duration-300 text-white shrink-0 shadow-sm">
                        <ArrowRight size={11} className="group-hover:translate-x-0.5 transition-transform duration-300" />
                      </div>
                    </div>
                  </motion.button>
                );
              })
            ) : (
              ['Jerseys', 'T-Shirts', 'Shirts', 'Hoodies', 'Accessories'].map((catName, idx) => {
                const thumbUrl = categoryFallbackImages[catName];
                
                return (
                  <motion.button
                    key={catName}
                    onClick={() => {
                      setSearchInput(catName);
                      setSearchQuery(catName);
                      setTimeout(() => document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' }), 100);
                    }}
                    className="group flex flex-col text-left focus:outline-none bg-[var(--color-surface-card)] rounded-xl border border-[var(--color-border)] p-5 cursor-pointer relative overflow-hidden transition-all duration-500 hover:border-white/20 hover:-translate-y-2 hover:shadow-[0_25px_50px_-15px_rgba(0,0,0,0.6)] aspect-[4/3] active:scale-98"
                    style={{ transformStyle: 'preserve-3d', perspective: '1000px' }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/35 to-transparent z-10" />
                    <div className="absolute inset-0 bg-noise opacity-[0.03] pointer-events-none z-15" />
                    <img
                      src={thumbUrl}
                      alt={catName}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out z-0 opacity-80"
                    />
                    
                    <div className="relative z-20 mt-auto flex items-end justify-between w-full" style={{ transform: 'translateZ(30px)' }}>
                      <div className="flex flex-col">
                        <span className="text-[7px] font-bold tracking-[0.3em] text-zinc-400 uppercase mb-1.5 font-mono block">
                          {formatIndex(idx)} / ARCHIVE
                        </span>
                        <h3 className="text-sm sm:text-base font-medium font-display tracking-[0.1em] uppercase text-white leading-tight">
                          {catName}
                        </h3>
                        <span className="text-[6px] font-bold tracking-[0.2em] text-white/60 uppercase mt-2.5 block opacity-0 group-hover:opacity-100 transform translate-y-1 group-hover:translate-y-0 transition-all duration-300 font-mono">
                          EXPLORE &rarr;
                        </span>
                      </div>
                      <div className="w-7 h-7 rounded-full bg-white/5 backdrop-blur-sm flex items-center justify-center border border-white/10 group-hover:bg-white group-hover:text-black group-hover:scale-105 transition-all duration-300 text-white shrink-0 shadow-sm">
                        <ArrowRight size={11} className="group-hover:translate-x-0.5 transition-transform duration-300" />
                      </div>
                    </div>
                  </motion.button>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* 3. Product Catalog Section */}
      <section id="catalog" className="py-16 bg-[var(--color-background)] border-t border-[var(--color-border)] relative z-10">
        <div className="container mx-auto px-6 md:px-12">
          
          <FadeUp className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-16 gap-8 pb-8 border-b border-[var(--color-border)]">
            <div className="max-w-2xl select-none">
              <span className="text-[8px] font-black uppercase tracking-[0.25em] text-[var(--color-secondary)] mb-2.5 block">
                Catalog Archive
              </span>
              <h2 className="text-4xl sm:text-5xl font-bold text-[var(--color-primary)] font-display tracking-tighter leading-none mb-4 uppercase">
                Best Sellers
              </h2>
              <p className="text-xs text-[var(--color-secondary)] uppercase tracking-wider font-semibold font-sans">
                Strictly structured silhouettes. Premium imported luxury gear.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
              <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-72 group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-secondary)] group-focus-within:text-[var(--color-accent)] transition-colors" size={14} />
                <input
                  type="text" 
                  placeholder="SEARCH ARCHIVE..."
                  value={searchInput} 
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 bg-[var(--color-surface)] rounded-xl text-xs font-semibold focus:outline-none placeholder:text-[var(--color-secondary)]/50 border border-[var(--color-border)] focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)] transition-all text-[var(--color-primary)] tracking-[0.1em] font-sans"
                />
              </form>
              <div className="relative bg-[var(--color-surface)] rounded-xl px-5 py-3.5 flex-shrink-0 border border-[var(--color-border)] focus-within:border-[var(--color-accent)] transition-all flex items-center w-full sm:w-56 lg:w-auto">
                <select 
                  value={sortOrder} 
                  onChange={handleSortChange}
                  className="appearance-none bg-transparent pr-10 text-[9px] font-black uppercase tracking-[0.2em] text-[var(--color-primary)] focus:outline-none cursor-pointer w-full"
                >
                  <option value="-created_at" className="bg-[var(--color-surface-card)] text-[var(--color-primary)]">Newest Drops</option>
                  <option value="price" className="bg-[var(--color-surface-card)] text-[var(--color-primary)]">Price: Low to High</option>
                  <option value="-price" className="bg-[var(--color-surface-card)] text-[var(--color-primary)]">Price: High to Low</option>
                </select>
                <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--color-secondary)] border-none" size={14} />
              </div>
            </div>
          </FadeUp>

          <FadeUp className="flex items-center gap-3 overflow-x-auto hide-scrollbar -mx-6 px-6 sm:mx-0 sm:px-0 flex-nowrap sm:flex-wrap mb-16">
            {[{ id: 'All', name: 'ALL ARCHIVE' }, ...(categories || [])].map((cat) => {
              const isActive = categoryId === cat.id;
              const activeClasses = 'bg-[var(--color-primary)] text-[var(--color-background)] border-[var(--color-primary)] shadow-sm';
                
              return (
                <button
                  key={cat.id}
                  onClick={() => handleCategorySelect(cat.id)}
                  className={`px-6 py-3 rounded-full text-[9px] font-black uppercase tracking-[0.2em] transition-all duration-300 border cursor-pointer flex-shrink-0 active:scale-95 ${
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
            <div className="text-center py-20 select-none">
              <p className="text-red-400 font-bold uppercase tracking-widest text-xs">Unable to load archive items.</p>
              <button 
                onClick={() => window.location.reload()}
                className="mt-6 px-8 py-3.5 border border-red-500/20 text-red-400 text-[10px] font-bold tracking-widest uppercase hover:bg-red-500 hover:text-white transition-colors cursor-pointer active:scale-95"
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
                      staggerChildren: 0.08
                    }
                  }
                }}
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8"
              >
                {products.map(product => (
                  <motion.div 
                    key={product.id}
                    variants={{
                      hidden: { opacity: 0, y: 20 },
                      show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
                    }}
                  >
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </motion.div>
              {(hasPrevious || hasNext) && (
                <div className="mt-24 flex items-center justify-center gap-6 select-none">
                  <button 
                    onClick={() => setPage(p => Math.max(1, p - 1))} 
                    disabled={!hasPrevious}
                    className={`w-14 h-14 rounded-full flex items-center justify-center transition-all border ${
                      hasPrevious 
                        ? 'border-[var(--color-border)] hover:border-[var(--color-accent)] text-[var(--color-primary)] bg-[var(--color-surface)] hover:bg-[var(--color-accent)] hover:text-white cursor-pointer active:scale-90' 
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
                        ? 'border-[var(--color-border)] hover:border-[var(--color-accent)] text-[var(--color-primary)] bg-[var(--color-surface)] hover:bg-[var(--color-accent)] hover:text-white cursor-pointer active:scale-90' 
                        : 'border-[var(--color-border)] text-[var(--color-secondary)]/30 cursor-not-allowed bg-transparent'
                    }`}
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-32 rounded-3xl bg-[var(--color-surface)] border border-[var(--color-border)] select-none">
              <p className="text-[var(--color-secondary)] uppercase tracking-[0.25em] text-xs font-black mb-6">No products catalogued</p>
              {(searchQuery || categoryId !== 'All') && (
                <button 
                  onClick={() => { setSearchQuery(''); setSearchInput(''); setCategoryId('All'); }}
                  className="px-8 py-3.5 bg-[var(--color-accent)] text-white border border-[var(--color-accent)] hover:bg-black hover:text-white hover:border-black rounded-xl text-[9px] font-black uppercase tracking-[0.2em] transition-all cursor-pointer hover:shadow-md active:scale-95"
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
