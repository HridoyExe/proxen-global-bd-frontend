import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, MessageCircle, ShieldCheck, Truck, Star, Sparkles } from 'lucide-react';
import { useProductDetails } from '../api/queries';
import LoadingSpinner from '../components/LoadingSpinner';
import { getImageUrl } from '../utils/getImageUrl';

export default function ProductDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const id = slug ? slug.split('-')[0] : null;
  const { data: product, isLoading, isError } = useProductDetails(id);
  const [activeImage, setActiveImage] = useState(null);
  const [zoomStyle, setZoomStyle] = useState({});
  const [isZooming, setIsZooming] = useState(false);
  
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);

  const allSizes = useMemo(() => {
      if (!product?.variants) return [];
      const sizes = product.variants.flatMap(v => v.size ? v.size.split(/[\s,]+/) : []).map(s => s.trim()).filter(s => s !== '');
      return [...new Set(sizes)];
  }, [product]);

  const allColors = useMemo(() => {
      if (!product?.variants) return [];
      const colors = product.variants.flatMap(v => v.color ? v.color.split(/[\s,]+/) : []).map(c => c.trim()).filter(c => c !== '');
      return [...new Set(colors)];
  }, [product]);

  const inStockVariants = useMemo(() => {
      if (!product?.variants) return [];
      return product.variants.filter(v => v.stock > 0);
  }, [product]);

  const checkSizeMatch = (v, targetSize) => {
      if (!targetSize) return true;
      if (!v.size) return false;
      return v.size.split(/[\s,]+/).map(s => s.trim()).includes(targetSize);
  };

  const checkColorMatch = (v, targetColor) => {
      if (!targetColor) return true;
      if (!v.color) return false;
      return v.color.split(/[\s,]+/).map(c => c.trim()).includes(targetColor);
  };

  const isSizeAvailable = (size) => {
      if (!selectedColor) return inStockVariants.some(v => checkSizeMatch(v, size));
      return inStockVariants.some(v => checkSizeMatch(v, size) && checkColorMatch(v, selectedColor));
  };

  const isColorAvailable = (color) => {
      if (!selectedSize) return inStockVariants.some(v => checkColorMatch(v, color));
      return inStockVariants.some(v => checkSizeMatch(v, selectedSize) && checkColorMatch(v, color));
  };

  const isSelectionValid = useMemo(() => {
      const hasVariants = product?.variants && product.variants.length > 0;
      const isAvailable = product?.is_available && (!hasVariants || product.variants.some(v => parseInt(v.stock, 10) > 0));
      
      if (!isAvailable) return false;
      if (allSizes.length === 0 && allColors.length === 0) return true;
      
      const sizeNeeded = allSizes.length > 0;
      const colorNeeded = allColors.length > 0;
      
      if (sizeNeeded && !selectedSize) return false;
      if (colorNeeded && !selectedColor) return false;
      
      return inStockVariants.some(v => 
          (!sizeNeeded || checkSizeMatch(v, selectedSize)) && 
          (!colorNeeded || checkColorMatch(v, selectedColor))
      );
  }, [product, allSizes, allColors, selectedSize, selectedColor, inStockVariants]);

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-[var(--color-background)]"><LoadingSpinner /></div>;
  
  if (isError || !product) {
    return (
      <div className="container mx-auto px-6 py-32 text-center min-h-screen flex flex-col items-center justify-center bg-[var(--color-background)]">
        <h2 className="text-4xl font-black mb-4 tracking-tighter uppercase font-display text-[var(--color-primary)]">ARCHIVE ITEM NOT FOUND</h2>
        <p className="text-[var(--color-secondary)] mb-8 uppercase text-xs tracking-widest">The item is unavailable or doesn't exist in our repository.</p>
        <button onClick={() => navigate(-1)} className="bg-[var(--color-accent)] text-white px-8 py-3.5 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-black hover:text-white transition-all cursor-pointer">
          Return to Catalog
        </button>
      </div>
    );
  }

  const fallbackImage = product.images?.length > 0 ? getImageUrl(product.images[0].image) : '/images/download.jpg';
  const mainImage = activeImage ? getImageUrl(activeImage) : (product.image ? getImageUrl(product.image) : fallbackImage);

  const galleryImages = [];
  if (product.image) galleryImages.push(getImageUrl(product.image));
  else if (product.images?.length > 0) galleryImages.push(getImageUrl(product.images[0].image));

  if (product.images) {
    product.images.forEach(img => {
      const formattedImg = getImageUrl(img.image);
      if (!galleryImages.includes(formattedImg)) galleryImages.push(formattedImg);
    });
  }

  const handleWhatsAppOrder = () => {
    let orderDetails = `Hi PROXEN, I'm interested in ordering this premium piece:\n\n*${product.name}*\nSKU: ${product.sku || 'N/A'}\nPrice: ৳${parseFloat(product.price).toLocaleString('en-IN')}`;
    
    if (selectedSize) orderDetails += `\nSize Selection: ${selectedSize}`;
    if (selectedColor) orderDetails += `\nColor Selection: ${selectedColor}`;
    
    orderDetails += `\n\nPlease let me know availability and delivery details.`;

    const message = encodeURIComponent(orderDetails);
    const phone = "8801758779032";
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
  };

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomStyle({
      transformOrigin: `${x}% ${y}%`,
      transform: 'scale(2.2)'
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="bg-[var(--color-background)] min-h-screen pb-32 pt-10"
    >
      <div className="container mx-auto px-6">
        
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center gap-3.5 text-[10px] font-black uppercase tracking-[0.25em] text-[var(--color-secondary)] hover:text-[var(--color-primary)] transition-colors mb-12 group cursor-pointer"
        >
          <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> Back to Archive
        </button>

        <div className="flex flex-col lg:flex-row gap-16 lg:gap-24">
          
          <div className="w-full lg:w-1/2">
            <div className="sticky top-32">
              <AnimatePresence mode="wait">
                <motion.div 
                  key={mainImage}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6 }}
                  className="aspect-[4/5] bg-[var(--color-surface)] overflow-hidden relative rounded-2xl border border-[var(--color-border)] shadow-2xl hover:shadow-[0_20px_50px_rgba(130,200,229,0.1)] transition-shadow duration-500"
                  onMouseMove={handleMouseMove}
                  onMouseEnter={() => setIsZooming(true)}
                  onMouseLeave={() => {
                    setIsZooming(false);
                    setZoomStyle({ transformOrigin: 'center center', transform: 'scale(1)' });
                  }}
                >
                  <img 
                    src={mainImage} 
                    alt={product.name} 
                    className={`w-full h-full object-contain cursor-crosshair ${!isZooming ? 'transition-all duration-300' : ''} opacity-90`}
                    style={isZooming ? zoomStyle : { transformOrigin: 'center center', transform: 'scale(1)' }}
                  />
                  {!(product?.is_available && (!product?.variants?.length || product.variants.some(v => parseInt(v.stock, 10) > 0))) && (
                     <div className="absolute top-6 right-6 glassmorphism-luxury text-[9px] font-black px-4 py-2 uppercase tracking-widest text-red-400 border border-red-500/20 rounded-md">
                       Out of Stock
                     </div>
                  )}
                </motion.div>
              </AnimatePresence>
              
              {galleryImages.length > 1 && (
                <div className="flex gap-4 mt-6 overflow-x-auto hide-scrollbar pb-2">
                  {galleryImages.map((img, idx) => (
                    <button 
                      key={idx}
                      onClick={() => setActiveImage(img)}
                      className={`w-20 h-24 sm:w-24 sm:h-28 flex-shrink-0 overflow-hidden rounded-xl transition-all duration-500 border bg-[var(--color-surface)] cursor-pointer ${
                        mainImage === img 
                          ? 'border-[var(--color-accent-cyan)] opacity-100 glow-cyan' 
                          : 'border-[var(--color-border)] opacity-70 hover:opacity-100 hover:border-[var(--color-secondary)]'
                      }`}
                    >
                      <img src={img} alt={`Gallery ${idx}`} className="w-full h-full object-cover opacity-90" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="w-full lg:w-1/2 lg:pl-10">
            <div className="flex flex-col max-w-xl select-none">
              
              <div className="flex items-center gap-2 mb-6">
                <span className="text-[9px] font-medium uppercase tracking-[0.25em] text-[var(--color-accent)] font-ui">
                  {product.category_name || 'Archive Collection'}
                </span>
                <span className="text-[var(--color-secondary)]/30">•</span>
                <span className="text-[9px] font-black uppercase tracking-[0.25em] text-[var(--color-accent)] flex items-center gap-1.5">
                  <Sparkles size={8} /> Rare Piece
                </span>
              </div>
              
              <h1 className="text-4xl lg:text-6xl font-bold tracking-tight mb-6 leading-[1.05] text-[var(--color-primary)] font-sans uppercase">
                {product.name}
              </h1>
              
              <div className="flex items-center gap-1.5 mb-8 bg-[var(--color-surface)] border border-[var(--color-border)] self-start px-3.5 py-1.5 rounded-lg">
                <Star size={12} fill="currentColor" className="text-yellow-500" />
                <span className="text-[10px] font-black text-[var(--color-primary)]">4.9 / 5.0</span>
                <span className="text-[var(--color-border)]">|</span>
                <span className="text-[10px] font-bold text-[var(--color-secondary)] uppercase tracking-wider">Curated</span>
              </div>
              
              <div className="text-3xl font-bold text-[var(--color-primary)] tracking-wider mb-10 font-satoshi">
                ৳ {parseFloat(product.price).toLocaleString('en-IN')}
              </div>

              <div className="h-px w-full bg-[var(--color-border)] mb-10"></div>
              
              <div className="text-[var(--color-secondary)] leading-relaxed mb-12 text-sm font-medium font-sans">
                <p className="whitespace-pre-line">
                  {product.description || 'Experience the pinnacle of digital design and craftsmanship. This item has been meticulously curated for our global collection, embodying modern luxury and minimal aesthetics.'}
                </p>
              </div>

              {(allSizes.length > 0 || allColors.length > 0) && (
                  <div className="mb-12 space-y-8 bg-[var(--color-surface)] p-6 rounded-2xl border border-[var(--color-border)]">
                      
                      {allSizes.length > 0 && (
                          <div>
                              <div className="flex justify-between items-center mb-4">
                                  <h3 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-primary)]">Size Silhouette</h3>
                                  {selectedSize && !isSizeAvailable(selectedSize) && (
                                      <span className="text-[9px] text-red-500 font-bold uppercase tracking-wider">
                                        {allColors.length > 0 ? "Unavailable in chosen color" : "Out of stock"}
                                      </span>
                                  )}
                              </div>
                              <div className="flex flex-wrap gap-3">
                                  {allSizes.map((size) => {
                                      const available = isSizeAvailable(size);
                                      const isSelected = selectedSize === size;
                                      return (
                                          <button 
                                              key={size}
                                              onClick={() => setSelectedSize(size === selectedSize ? null : size)}
                                              className={`min-w-[3.5rem] px-5 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all duration-300 relative cursor-pointer border ${
                                                  isSelected 
                                                    ? (available ? 'bg-[var(--color-primary)] text-[var(--color-background)] border-[var(--color-primary)] shadow-sm font-black' : 'bg-red-500/10 text-red-500 border-red-500/20')
                                                    : (available ? 'bg-transparent border-[var(--color-border)] text-[var(--color-secondary)] hover:border-[var(--color-secondary)] hover:text-[var(--color-primary)]' : 'bg-transparent border-[var(--color-border)]/40 text-[var(--color-secondary)]/20 opacity-40')
                                              }`}
                                          >
                                              {size}
                                              {!available && (
                                                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden rounded-xl">
                                                    <div className="w-[130%] h-px bg-[var(--color-primary)]/20 rotate-12 origin-center"></div>
                                                  </div>
                                              )}
                                          </button>
                                      );
                                  })}
                              </div>
                          </div>
                      )}

                      {allColors.length > 0 && (
                          <div>
                              <div className="flex justify-between items-center mb-4">
                                  <h3 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-primary)]">Color Palette</h3>
                                  {selectedColor && !isColorAvailable(selectedColor) && (
                                      <span className="text-[9px] text-red-500 font-bold uppercase tracking-wider">
                                        {allSizes.length > 0 ? "Unavailable in chosen size" : "Out of stock"}
                                      </span>
                                  )}
                              </div>
                              <div className="flex flex-wrap gap-3">
                                  {allColors.map((color) => {
                                      const available = isColorAvailable(color);
                                      const isSelected = selectedColor === color;
                                      return (
                                          <button 
                                              key={color}
                                              onClick={() => setSelectedColor(color === selectedColor ? null : color)}
                                              className={`px-5 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all duration-300 relative cursor-pointer border ${
                                                  isSelected 
                                                    ? (available ? 'bg-[var(--color-primary)] text-[var(--color-background)] border-[var(--color-primary)] shadow-sm font-black' : 'bg-red-500/10 text-red-500 border-red-500/20')
                                                    : (available ? 'bg-transparent border-[var(--color-border)] text-[var(--color-secondary)] hover:border-[var(--color-secondary)] hover:text-[var(--color-primary)]' : 'bg-transparent border-[var(--color-border)]/40 text-[var(--color-secondary)]/20 opacity-40')
                                              }`}
                                          >
                                              {color}
                                              {!available && (
                                                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden rounded-xl">
                                                    <div className="w-[130%] h-px bg-[var(--color-primary)]/20 -rotate-12 origin-center"></div>
                                                  </div>
                                              )}
                                          </button>
                                      );
                                  })}
                              </div>
                          </div>
                      )}
                  </div>
              )}
              
              <div className="grid grid-cols-2 gap-y-6 gap-x-12 mb-10 border-y border-[var(--color-border)] py-8">
                <div>
                  <div className="text-[9px] font-black uppercase tracking-widest text-[var(--color-secondary)] mb-2">Item SKU</div>
                  <div className="text-xs font-bold text-[var(--color-primary)] tracking-wider">{product.sku || 'PROX-N/A'}</div>
                </div>
                <div>
                  <div className="text-[9px] font-black uppercase tracking-widest text-[var(--color-secondary)] mb-2">Availability Status</div>
                  <div className={`text-xs font-bold flex items-center gap-2 tracking-wider ${product?.is_available && (!product?.variants?.length || product.variants.some(v => parseInt(v.stock, 10) > 0)) ? 'text-[var(--color-accent-cyan)] glow-text-cyan' : 'text-red-400'}`}>
                    {product?.is_available && (!product?.variants?.length || product.variants.some(v => parseInt(v.stock, 10) > 0)) ? (
                      <>
                        <span className="relative flex h-1.5 w-1.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--color-accent-cyan)] opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[var(--color-accent-cyan)]"></span>
                        </span>
                        IN REPOSITORY
                      </>
                    ) : 'NOT AVAILABLE'}
                  </div>
                </div>
              </div>

              <motion.button 
                whileHover={{ scale: isSelectionValid ? 1.02 : 1 }}
                whileTap={{ scale: isSelectionValid ? 0.98 : 1 }}
                onClick={handleWhatsAppOrder}
                disabled={!isSelectionValid}
                className={`w-full py-5 rounded-full flex items-center justify-center gap-3 text-[10px] font-bold uppercase tracking-[1px] transition-all duration-300 cursor-pointer border ${
                  isSelectionValid 
                    ? 'bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white border-transparent hover:opacity-90 shadow-md' 
                    : 'bg-[var(--color-surface)] text-[var(--color-secondary)]/40 border-[var(--color-border)] cursor-not-allowed'
                } font-ui`}
              >
                <MessageCircle size={14} />
                {isSelectionValid ? 'WhatsApp Concierge Inquiry' : (!(product?.is_available && (!product?.variants?.length || product.variants.some(v => parseInt(v.stock, 10) > 0))) ? 'SOLD OUT' : 'Select Silhouette Specs')}
              </motion.button>

              <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-8 text-[9px] uppercase tracking-[0.2em] text-[var(--color-secondary)] font-black">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck size={14} className="text-[var(--color-accent-cyan)]" /> Authentic import seal
                </div>
                <div className="flex items-center gap-2.5">
                  <Truck size={14} className="text-[var(--color-accent-pink)]" /> Expedited secure courier
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </motion.div>
  );
}
