import { Link } from 'react-router-dom';
import { getImageUrl } from '../utils/getImageUrl';
import { Eye, Star } from 'lucide-react';

export default function ProductCard({ product }) {
  const rawImageUrl = product.image || (product.images && product.images.length > 0 ? product.images[0].image : '/images/download.jpg');
  const imageUrl = getImageUrl(rawImageUrl);

  const hasVariants = product.variants && product.variants.length > 0;
  const isAvailable = product.is_available && (!hasVariants || product.variants.some(v => parseInt(v.stock, 10) > 0));

  return (
    <div className="group flex flex-col bg-[var(--color-surface-card)] rounded-2xl overflow-hidden transition-all duration-500 hover:-translate-y-2 hover:glow-cyan hover:shadow-[0_20px_50px_rgba(130,200,229,0.15)] relative border border-[var(--color-border)]">
      
      <div className="relative aspect-[3/4] overflow-hidden bg-[var(--color-surface)] rounded-t-2xl">
        <Link to={`/product/${product.id}${product.slug ? `-${product.slug}` : ''}`} className="block w-full h-full relative z-0">
          <img 
            src={imageUrl} 
            alt={product.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out opacity-95 group-hover:opacity-100"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </Link>

        <div className="absolute top-4 left-4 flex flex-col gap-2 z-10 pointer-events-none">
          {!isAvailable ? (
            <span className="glassmorphism-luxury text-[9px] font-black px-3.5 py-1.5 uppercase tracking-widest text-red-400 border border-red-500/20 rounded-md">
              Sold Out
            </span>
          ) : product.is_new ? (
            <span className="bg-[var(--color-accent-pink)] text-white text-[9px] font-black px-3.5 py-1.5 uppercase tracking-widest rounded-md glow-pink">
              New Drop
            </span>
          ) : null}
        </div>

        <div className="absolute top-4 right-4 z-10 flex items-center justify-center w-7 h-7 bg-white/80 backdrop-blur-md border border-black/5 rounded-full shadow-sm">
          <span className="relative flex h-2 w-2">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isAvailable ? 'bg-[var(--color-accent-cyan)]' : 'bg-red-400'}`}></span>
            <span className={`relative inline-flex rounded-full h-2 w-2 ${isAvailable ? 'bg-[var(--color-accent-cyan)]' : 'bg-red-500'}`}></span>
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[0.22,1,0.36,1] z-20 p-4">
           <Link 
             to={`/product/${product.id}${product.slug ? `-${product.slug}` : ''}`}
             className="w-full bg-[var(--color-accent)]/10 hover:bg-[var(--color-accent)] backdrop-blur-lg text-[var(--color-primary)] hover:text-white py-4 flex items-center justify-center gap-2 rounded-xl uppercase tracking-[0.25em] text-[10px] font-black transition-all duration-300 border border-[var(--color-accent)]/20 hover:border-transparent cursor-pointer glow-cyan"
           >
             <Eye size={12} /> Quick View
           </Link>
        </div>
      </div>
      
      <div className="flex flex-col p-4 sm:p-6 bg-[var(--color-surface-card)]">
        <p className="text-[9px] uppercase tracking-[0.25em] text-[var(--color-accent)] mb-2.5 font-medium font-ui">
          {product.category_name || 'Archive Collection'}
        </p>
        
        <Link 
          to={`/product/${product.id}${product.slug ? `-${product.slug}` : ''}`} 
          className="block group-hover:text-[var(--color-accent)] transition-colors duration-300 mb-2"
        >
          <h3 className="text-sm font-bold leading-snug line-clamp-1 text-[var(--color-primary)] font-sans uppercase tracking-wider">
            {product.name}
          </h3>
        </Link>
        
        <div className="flex justify-between items-center mt-3 pt-3 border-t border-[var(--color-border)]">
          <div className="text-sm font-bold text-[var(--color-primary)] tracking-wider font-satoshi">
            ৳ {parseFloat(product.price).toLocaleString('en-IN')}
          </div>
          <div className="flex items-center gap-1 text-[#F59E0B] bg-[var(--color-surface)] px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md border border-[var(--color-border)]">
            <Star size={10} fill="currentColor" className="text-yellow-500" />
            <span className="text-[9px] font-black text-[var(--color-secondary)]">4.9</span>
          </div>
        </div>
      </div>
    </div>
  );
}
