import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getImageUrl } from '../utils/getImageUrl';
import { Eye, Star, Heart, ShoppingBag, Check } from 'lucide-react';
import { toast } from 'sonner';

export default function ProductCard({ product }) {
  const rawImageUrl = product.image || (product.images && product.images.length > 0 ? product.images[0].image : '/images/download.jpg');
  const imageUrl = getImageUrl(rawImageUrl);

  const hasVariants = product.variants && product.variants.length > 0;
  const isAvailable = product.is_available && (!hasVariants || product.variants.some(v => parseInt(v.stock, 10) > 0));

  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isAddedToCart, setIsAddedToCart] = useState(false);

  useEffect(() => {
    try {
      const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
      setIsWishlisted(wishlist.includes(product.id));
    } catch (e) {
      setIsWishlisted(false);
    }
  }, [product.id]);

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
      let updated;
      if (wishlist.includes(product.id)) {
        updated = wishlist.filter(id => id !== product.id);
        setIsWishlisted(false);
        toast.success(`Removed "${product.name}" from wishlist`);
      } else {
        updated = [...wishlist, product.id];
        setIsWishlisted(true);
        toast.success(`Added "${product.name}" to wishlist`);
      }
      localStorage.setItem('wishlist', JSON.stringify(updated));
      window.dispatchEvent(new Event('wishlist-updated'));
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAvailable) {
      toast.error("This product is currently out of stock");
      return;
    }
    try {
      const cart = JSON.parse(localStorage.getItem('cart') || '[]');
      const existing = cart.find(item => item.id === product.id);
      if (existing) {
        existing.quantity = (existing.quantity || 1) + 1;
      } else {
        cart.push({
          id: product.id,
          name: product.name,
          price: product.price,
          image: rawImageUrl,
          category_name: product.category_name,
          quantity: 1
        });
      }
      localStorage.setItem('cart', JSON.stringify(cart));
      setIsAddedToCart(true);
      toast.success(`Added "${product.name}" to cart`);
      window.dispatchEvent(new Event('cart-updated'));
      setTimeout(() => setIsAddedToCart(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="group flex flex-col relative select-none">
      
      <div className="relative aspect-[3/4] overflow-hidden bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] group-hover:border-[var(--color-accent)] transition-colors duration-500">
        <Link to={`/product/${product.id}${product.slug ? `-${product.slug}` : ''}`} className="block w-full h-full relative z-0">
          <img 
            src={imageUrl} 
            alt={product.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out opacity-95 group-hover:opacity-100"
          />
        </Link>

        {/* Minimal Badges */}
        <div className="absolute top-4 left-4 flex flex-col gap-2 z-10 pointer-events-none">
          {!isAvailable ? (
            <span className="bg-black/90 backdrop-blur-md text-[7px] font-bold px-2.5 py-1 uppercase tracking-[0.2em] text-red-400 border border-red-500/20 rounded-md">
              Sold Out
            </span>
          ) : product.is_new ? (
            <span className="bg-white text-black text-[7px] font-bold px-2.5 py-1 uppercase tracking-[0.2em] rounded-md shadow-sm border border-black/5">
              New Drop
            </span>
          ) : null}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleWishlistToggle}
          className="absolute top-4 right-4 z-30 p-2 rounded-full bg-white/95 dark:bg-black/90 border border-[var(--color-border)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] transition-all duration-300 active:scale-90 text-[var(--color-primary)] focus:outline-none flex items-center justify-center shadow-sm"
          aria-label={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
        >
          <Heart size={13} className={isWishlisted ? "fill-[var(--color-accent)] text-[var(--color-accent)]" : "text-current"} />
        </button>

        {/* Zara/COS-Style Hover Action Overlay */}
        <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-all duration-300 z-20 flex flex-col justify-end p-4">
          <div className="flex flex-col gap-1.5 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300 ease-out">
            <button 
              onClick={handleAddToCart}
              disabled={!isAvailable}
              className={`w-full py-3 text-center uppercase tracking-[0.2em] text-[8px] font-black transition-all duration-200 active:scale-95 cursor-pointer border ${
                !isAvailable 
                  ? 'bg-zinc-900/90 text-zinc-500 cursor-not-allowed border-transparent'
                  : isAddedToCart
                    ? 'bg-[var(--color-accent)] text-white border-[var(--color-accent)]'
                    : 'bg-black text-white hover:bg-white hover:text-black border-black dark:bg-white dark:text-black dark:hover:bg-black dark:hover:text-white dark:border-white'
              }`}
            >
              {isAddedToCart ? (
                <span className="flex items-center justify-center gap-1.5"><Check size={11} /> ADDED TO BAG</span>
              ) : (
                <span className="flex items-center justify-center gap-1.5"><ShoppingBag size={11} /> ADD TO BAG</span>
              )}
            </button>
            <Link 
              to={`/product/${product.id}${product.slug ? `-${product.slug}` : ''}`}
              className="w-full py-2.5 text-center bg-white text-black hover:bg-black hover:text-white border border-white text-[8px] uppercase tracking-[0.2em] font-bold transition-all duration-200 active:scale-95 shadow-sm block dark:bg-black/90 dark:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black"
            >
              QUICK VIEW
            </Link>
          </div>
        </div>
      </div>
      
      {/* Details Area */}
      <div className="flex flex-col pt-3 select-none">
        <div className="flex items-center justify-between mb-1">
          <p className="text-[8px] uppercase tracking-[0.2em] text-[var(--color-secondary)] font-semibold font-ui">
            {product.category_name || 'Archive Collection'}
          </p>
          <div className="flex items-center gap-1 opacity-70">
            <Star size={8} fill="currentColor" className="text-yellow-500 border-none" />
            <span className="text-[8px] font-black text-[var(--color-secondary)]">4.9</span>
          </div>
        </div>
        
        <Link 
          to={`/product/${product.id}${product.slug ? `-${product.slug}` : ''}`} 
          className="block group-hover:text-[var(--color-secondary)] transition-colors duration-300"
        >
          <h3 className="text-xs font-semibold leading-snug line-clamp-1 text-[var(--color-primary)] font-sans uppercase tracking-widest">
            {product.name}
          </h3>
        </Link>
        
        <div className="flex justify-between items-center mt-2 pt-2 border-t border-[var(--color-border)]">
          <div className="text-xs font-bold text-[var(--color-primary)] tracking-widest font-satoshi">
            ৳ {parseFloat(product.price).toLocaleString('en-IN')}
          </div>
          
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-1.5 w-1.5">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isAvailable ? 'bg-[var(--color-accent)]' : 'bg-red-400'}`}></span>
              <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${isAvailable ? 'bg-[var(--color-accent)]' : 'bg-red-500'}`}></span>
            </span>
            <span className="text-[7px] font-bold text-[var(--color-secondary)] uppercase tracking-[0.15em]">
              {isAvailable ? 'In Stock' : 'Out of Stock'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
