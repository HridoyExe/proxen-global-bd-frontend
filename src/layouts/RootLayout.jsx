import { useEffect, useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShoppingBag, Menu, X, Loader2, Sun, Moon } from 'lucide-react';
import { toast } from 'sonner';
import Lenis from 'lenis';
import { useAuthStore } from '../store/useAuthStore';
import { useThemeStore } from '../store/useThemeStore';
import { loginAdmin } from '../api/queries';

export default function RootLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [mousePos, setMousePos] = useState({ x: -100, y: -100 });
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  }, [theme]);

  useEffect(() => {
    setTimeout(() => {
      setIsMounted(true);
    }, 0);
    
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
    if (!isTouchDevice) {
      window.addEventListener('mousemove', handleMouseMove);
    }

    return () => {
      lenis.destroy();
      if (!isTouchDevice) {
        window.removeEventListener('mousemove', handleMouseMove);
      }
    };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    setTimeout(() => {
      setIsMobileMenuOpen(false);
    }, 0);
  }, [location.pathname]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setIsLoggingIn(true);
    try {
      const data = await loginAdmin({ email: adminEmail, password: adminPassword });
      if (data.access) {
        login(data.access, data.refresh);
        toast.success('Admin authentication successful');
        setIsAdminModalOpen(false);
        setAdminEmail('');
        setAdminPassword('');
        navigate('/admin/dashboard');
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Invalid credentials');
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[var(--color-background)] text-[var(--color-primary)] font-sans selection:bg-[var(--color-accent)] selection:text-white relative">
      <div className="bg-noise-animated"></div>

      {isMounted && (
        <div 
          className="pointer-events-none fixed inset-0 z-30 opacity-0 md:opacity-100 transition-opacity duration-300"
          style={{
            background: `radial-gradient(500px at ${mousePos.x}px ${mousePos.y}px, rgba(108, 99, 255, 0.08), rgba(0, 245, 212, 0.02) 40%, transparent 80%)`
          }}
        />
      )}

      <header 
        className={`fixed top-0 w-full z-40 transition-all duration-500 border-b bg-[var(--color-surface)]/85 backdrop-blur-md border-[var(--color-border)] ${
          isScrolled ? 'shadow-lg' : ''
        }`}
      >
        <div className={`container mx-auto px-6 md:px-12 flex items-center justify-between transition-all duration-500 ${
          isScrolled ? 'py-4' : 'py-7'
        }`}>
          
          <div className="md:hidden flex-1 flex items-center">
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-[var(--color-primary)] focus:outline-none">
              {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>

          <div className="flex-none md:flex-none flex justify-center md:justify-start">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-8 h-8 rounded-lg overflow-hidden border border-[var(--color-border)] group-hover:border-[var(--color-primary)] transition-all p-1 bg-black flex items-center justify-center">
                <img src="/images/proxen_logo_icon.png" alt="Proxen Logo" className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300" />
              </div>
              <span className="text-[12px] sm:text-[15px] font-extrabold tracking-[0.15em] sm:tracking-[0.2em] uppercase font-display text-[var(--color-primary)] transition-colors flex flex-col sm:flex-row sm:items-center gap-1">
                <span>PROXEN</span>
                <span className="text-[8px] sm:text-[9px] tracking-[0.1em] sm:tracking-[0.15em] text-[var(--color-secondary)] font-black uppercase">GLOBAL BD</span>
              </span>
            </Link>
          </div>
          
          <div className="hidden md:flex items-center gap-10 absolute left-1/2 -translate-x-1/2">
            {['Collections', 'New Arrivals', 'Best Sellers'].map((item) => {
              const filterKey = item === 'Collections' ? 'all' : item === 'New Arrivals' ? 'new-arrivals' : 'best-sellers';
              return (
                <Link 
                  key={item} 
                  to={`/?filter=${filterKey}`} 
                  className="relative py-2 text-[11px] font-medium uppercase tracking-[2px] text-[var(--color-primary)]/85 hover:text-[var(--color-primary)] transition-colors group font-ui"
                >
                  {item}
                  <span className="absolute bottom-0 left-0 w-0 h-[1.5px] bg-[var(--color-primary)] transition-all duration-300 group-hover:w-full"></span>
                </Link>
              );
            })}
          </div>

          <div className="flex-1 md:flex-none flex items-center justify-end gap-4 sm:gap-6 relative z-10">
             <button className="text-[var(--color-primary)]/85 hover:text-[var(--color-primary)] transition-colors hidden lg:block">
               <Search size={18} strokeWidth={1.5} />
             </button>
             <button 
               onClick={toggleTheme} 
               className="text-[var(--color-primary)]/85 hover:text-[var(--color-primary)] transition-colors relative cursor-pointer"
               aria-label="Toggle Theme"
             >
               {theme === 'light' ? <Moon size={18} strokeWidth={1.5} /> : <Sun size={18} strokeWidth={1.5} />}
             </button>
             <button className="text-[var(--color-primary)]/85 hover:text-[var(--color-primary)] transition-colors relative">
               <ShoppingBag size={18} strokeWidth={1.5} />
               <span className="absolute -top-1.5 -right-1.5 bg-[var(--color-primary)] text-[var(--color-background)] text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                 0
               </span>
             </button>
          </div>
        </div>

        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="md:hidden border-t overflow-hidden bg-[var(--color-surface)] border-[var(--color-border)]"
            >
              <div className="flex flex-col px-8 py-8 gap-5">
                {['Collections', 'New Arrivals', 'Best Sellers'].map((item) => {
                  const filterKey = item === 'Collections' ? 'all' : item === 'New Arrivals' ? 'new-arrivals' : 'best-sellers';
                  return (
                    <Link 
                      key={item} 
                      to={`/?filter=${filterKey}`} 
                      onClick={() => setIsMobileMenuOpen(false)} 
                      className="text-[11px] font-medium uppercase tracking-[2px] text-[var(--color-primary)] hover:text-[var(--color-secondary)] transition-colors font-ui"
                    >
                      {item}
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-grow w-full relative z-10 pt-20">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <Outlet />
        </motion.div>
      </main>

      <footer className={`w-full border-t border-white/10 py-12 relative z-10 mt-auto text-white transition-colors duration-300 ${theme === 'light' ? 'bg-[#1f2937]' : 'bg-[#09090b]'}`}>
        <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-8">
          
          <div className="col-span-1 md:col-span-4 lg:col-span-5 flex flex-col items-start">
            <div 
              onClick={() => setIsAdminModalOpen(true)} 
              className="flex items-center gap-3.5 mb-3 select-none cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-lg overflow-hidden border border-white/10 group-hover:border-[var(--color-accent-cyan)] transition-all p-1.5 bg-black flex items-center justify-center">
                <img src="/images/proxen_logo_icon.png" alt="Proxen Logo" className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300" />
              </div>
              <span className="text-xl font-extrabold tracking-[0.2em] uppercase font-display text-white group-hover:text-[var(--color-accent-cyan)] transition-colors flex flex-col">
                <span>PROXEN</span>
                <span className="text-[8px] tracking-[0.2em] text-white/40 font-black uppercase mt-0.5">GLOBAL BD</span>
              </span>
            </div>
            <p className="text-[12px] text-white/60 leading-relaxed max-w-xs font-medium">
              Premium fabrics and garments sourced, exported, and imported with reliability, quality, and worldwide reach.
            </p>
          </div>
          
          <div className="col-span-1 md:col-span-3 lg:col-span-2 flex flex-col gap-2.5">
            <h4 className="text-[9px] font-bold uppercase tracking-[2px] text-white mb-1 font-ui">Collections</h4>
            <Link to="/?filter-cat=Jerseys" className="text-[12px] font-medium text-white/65 hover:text-white transition-colors font-sans">Jerseys & Tops</Link>
            <Link to="/?filter-cat=T-Shirts" className="text-[12px] font-medium text-white/65 hover:text-white transition-colors font-sans">T-Shirts & Shirts</Link>
            <Link to="/?filter-cat=Hoodies" className="text-[12px] font-medium text-white/65 hover:text-white transition-colors font-sans">Hoodies & Jackets</Link>
            <Link to="/?filter-cat=Accessories" className="text-[12px] font-medium text-white/65 hover:text-white transition-colors font-sans">Accessories</Link>
          </div>

          <div className="col-span-1 md:col-span-3 lg:col-span-2 flex flex-col gap-2.5">
            <h4 className="text-[9px] font-bold uppercase tracking-[2px] text-white mb-1 font-ui">Support</h4>
            <Link to="/" className="text-[12px] font-medium text-white/65 hover:text-white transition-colors font-sans">WhatsApp Concierge</Link>
            <Link to="/" className="text-[12px] font-medium text-white/65 hover:text-white transition-colors font-sans">Shipping & Import Info</Link>
            <Link to="/" className="text-[12px] font-medium text-white/65 hover:text-white transition-colors font-sans">Returns & Claims</Link>
            <Link to="/" className="text-[12px] font-medium text-white/65 hover:text-white transition-colors font-sans">Size Guide</Link>
          </div>

          <div className="col-span-1 md:col-span-2 lg:col-span-3 flex flex-col gap-2.5">
            <h4 className="text-[9px] font-bold uppercase tracking-[2px] text-white mb-1 font-ui">Brand</h4>
            <div className="flex gap-5">
              <a href="#" className="text-[12px] font-medium text-white/65 hover:text-white transition-colors font-sans">Instagram</a>
              <a href="#" className="text-[12px] font-medium text-white/65 hover:text-white transition-colors font-sans">Twitter</a>
            </div>
            <a href="#" className="text-[12px] font-medium text-white/65 hover:text-white transition-colors font-sans">Editorial Journal</a>
          </div>

        </div>
        
        <div className="container mx-auto px-6 md:px-12 mt-10 pt-6 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-[9px] font-bold text-white/40 uppercase tracking-[0.15em]">
            © {new Date().getFullYear()} PROXEN GLOBAL. ALL RIGHTS RESERVED.
          </p>
          <div className="flex gap-8 text-[9px] font-bold text-white/40 uppercase tracking-[0.15em]">
            <Link to="/" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/" className="hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {isAdminModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAdminModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-[440px] glassmorphism-luxury p-6 sm:p-10 rounded-2xl glow-cyan z-50 overflow-hidden"
            >
              <div className="absolute -top-24 -left-24 w-48 h-48 rounded-full bg-[var(--color-accent-cyan)]/10 blur-[60px]" />
              <div className="absolute -bottom-24 -right-24 w-48 h-48 rounded-full bg-[var(--color-accent)]/10 blur-[60px]" />

              <div className="flex justify-between items-center mb-6 sm:mb-8 relative z-10">
                <h3 className="text-xl sm:text-2xl font-bold tracking-tight uppercase font-display text-[var(--color-primary)]">
                  System Access
                </h3>
                <button 
                  onClick={() => setIsAdminModalOpen(false)}
                  className="text-[var(--color-secondary)] hover:text-[var(--color-primary)] transition-colors p-1"
                >
                  <X size={20} />
                </button>
              </div>

              <p className="text-[9px] sm:text-[10px] text-[var(--color-secondary)] mb-5 sm:mb-6 uppercase tracking-[0.2em] font-semibold relative z-10">
                Authorized Personnel Only • RESTRICTED ZONE
              </p>

              <form onSubmit={handleAdminSubmit} className="space-y-5 sm:space-y-6 relative z-10">
                <div className="space-y-2">
                  <label htmlFor="modal-email" className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-primary)]">
                    Email Address
                  </label>
                  <input
                    id="modal-email"
                    type="email"
                    placeholder="admin@proxenglobal.com"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl text-sm focus:outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)] transition-all placeholder:text-[var(--color-secondary)]/50 text-[var(--color-primary)]"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="modal-password" className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-primary)]">
                    Password
                  </label>
                  <input
                    id="modal-password"
                    type="password"
                    placeholder="••••••••"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl text-sm focus:outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)] transition-all placeholder:text-[var(--color-secondary)]/50 text-[var(--color-primary)]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full py-3.5 sm:py-4 px-6 bg-[var(--color-accent-cyan)] text-black rounded-xl text-xs font-bold uppercase tracking-[0.2em] hover:bg-black hover:text-[var(--color-accent-cyan)] border border-[var(--color-accent-cyan)] transition-all flex items-center justify-center gap-3 mt-6 sm:mt-8 glow-cyan cursor-pointer"
                >
                  {isLoggingIn ? <Loader2 className="animate-spin animate-duration-1000" size={16} /> : null}
                  {isLoggingIn ? 'Verifying Credentials...' : 'Establish Access'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
