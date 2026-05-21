import { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, Package, Tags, LayoutDashboard, Settings, Menu, X } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

export default function AdminLayout() {
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/proxen-admin');
  };

  const navLinks = [
    { name: 'Overview', path: '/admin/dashboard', icon: <LayoutDashboard size={18} /> },
    { name: 'Products', path: '/admin/products', icon: <Package size={18} /> },
    { name: 'Categories', path: '/admin/categories', icon: <Tags size={18} /> },
  ];

  const sidebarContent = (isMobile = false) => (
    <>
      <div className="h-20 flex items-center px-8 border-b border-[var(--color-border)] gap-3 justify-between">
        <Link 
          to="/" 
          className="flex items-center gap-2 group"
          onClick={() => isMobile && setIsMobileSidebarOpen(false)}
        >
          <div className="w-7 h-7 rounded-md overflow-hidden border border-white/10 p-1 bg-black flex items-center justify-center">
            <img src="/images/proxen_logo_icon.png" alt="Proxen Logo" className="w-full h-full object-contain" />
          </div>
          <span className="text-sm font-bold tracking-[0.15em] uppercase font-display text-[var(--color-primary)]">PROXEN</span>
        </Link>
        {isMobile ? (
          <button 
            onClick={() => setIsMobileSidebarOpen(false)} 
            className="text-[var(--color-secondary)] hover:text-[var(--color-primary)] md:hidden"
          >
            <X size={20} />
          </button>
        ) : (
          <span className="ml-auto text-[9px] font-bold uppercase tracking-widest text-[var(--color-secondary)] bg-[var(--color-surface)] px-2 py-0.5 rounded border border-[var(--color-border)]">Admin</span>
        )}
      </div>
      
      <div className="flex-1 overflow-y-auto py-6 px-4">
        <div className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-secondary)] mb-4 px-2">Menu</div>
        <ul className="space-y-1">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <li key={link.name}>
                <Link 
                  to={link.path} 
                  onClick={() => isMobile && setIsMobileSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive 
                      ? 'bg-[var(--color-primary)] text-[var(--color-background)] shadow-md' 
                      : 'text-[var(--color-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-primary)]'
                  }`}
                >
                  {link.icon} 
                  {link.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      
      <div className="p-4 border-t border-[var(--color-border)] space-y-1">
        <button 
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-[var(--color-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-primary)] transition-all"
        >
          <Settings size={18} /> Settings
        </button>
        <button 
          onClick={() => {
            if (isMobile) setIsMobileSidebarOpen(false);
            handleLogout();
          }} 
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-500/10 transition-all"
        >
          <LogOut size={18} /> Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-[var(--color-background)] text-[var(--color-primary)] font-sans selection:bg-black selection:text-white relative overflow-hidden">
      
      <div className="hidden md:flex w-64 bg-[var(--color-background)] border-r border-[var(--color-border)] flex-col z-20 shrink-0">
        {sidebarContent(false)}
      </div>

      <AnimatePresence>
        {isMobileSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 z-30 md:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed inset-y-0 left-0 w-64 bg-[var(--color-background)] border-r border-[var(--color-border)] flex flex-col z-40 md:hidden"
            >
              {sidebarContent(true)}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col overflow-hidden relative bg-[var(--color-surface)] m-0 rounded-none md:m-4 md:rounded-xl border-x-0 border-t-0 md:border border-[var(--color-border)] shadow-sm">
        
        <header className="h-20 bg-[var(--color-surface-card)]/80 backdrop-blur-md border-b border-[var(--color-border)] flex items-center justify-between px-4 sm:px-6 md:px-10 z-10 sticky top-0 md:rounded-t-xl">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsMobileSidebarOpen(true)}
              className="md:hidden p-2 -ml-2 text-[var(--color-secondary)] hover:text-[var(--color-primary)] focus:outline-none"
              aria-label="Toggle Mobile Sidebar"
            >
              <Menu size={20} />
            </button>
            <div className="text-sm font-semibold text-[var(--color-secondary)] uppercase tracking-widest">
               {navLinks.find(link => location.pathname === link.path)?.name || 'Dashboard'}
            </div>
          </div>
          
          <div className="flex items-center gap-3 md:gap-4">
             <div className="text-xs font-semibold text-[var(--color-secondary)] uppercase tracking-widest hidden sm:block">Admin User</div>
             <div className="w-10 h-10 rounded-full bg-[var(--color-primary)] text-[var(--color-background)] flex items-center justify-center font-display font-medium text-lg">
                A
             </div>
          </div>
        </header>

        <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 sm:p-6 md:p-10 bg-[var(--color-surface)]" data-lenis-prevent="true">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
