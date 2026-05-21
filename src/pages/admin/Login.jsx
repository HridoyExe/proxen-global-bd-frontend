import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Loader2, ArrowLeft, Shield } from 'lucide-react';
import { loginAdmin } from '../../api/queries';
import { useAuthStore } from '../../store/useAuthStore';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const data = await loginAdmin({ email, password });
      if (data.access) {
        login(data.access, data.refresh);
        toast.success('System authentication successful');
        navigate('/admin/dashboard');
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Access Denied: Invalid credentials');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#050505] font-sans text-white selection:bg-[var(--color-accent)] selection:text-white relative overflow-hidden">
      <div className="bg-noise-animated"></div>

      <div className="absolute top-[20%] left-[-20%] w-[50vw] h-[50vw] rounded-full bg-[var(--color-accent)]/5 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[20%] right-[-20%] w-[50vw] h-[50vw] rounded-full bg-[var(--color-accent-cyan)]/5 blur-[120px] pointer-events-none"></div>

      <div className="p-8 relative z-10">
        <Link 
          to="/" 
          className="inline-flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.25em] text-[var(--color-secondary)] hover:text-white transition-colors group"
        >
          <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> 
          Return to Store
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 relative z-10">
        <div className="w-full max-w-[440px]">
          
          <div className="mb-10 text-center select-none">
            <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-full flex items-center justify-center mx-auto mb-6 glow-cyan">
              <Shield size={20} className="text-[var(--color-accent-cyan)]" />
            </div>
            <h1 className="text-3xl font-black tracking-tight mb-3 font-display uppercase">
              System Access
            </h1>
            <p className="text-xs text-[var(--color-secondary)] uppercase tracking-[0.15em] font-semibold">
              Establish secure identity parameters.
            </p>
          </div>

          <form 
            onSubmit={handleSubmit} 
            className="space-y-6 glassmorphism-luxury p-8 sm:p-10 rounded-2xl glow-cyan overflow-hidden relative"
          >
            <div className="absolute -top-12 -left-12 w-24 h-24 rounded-full bg-[var(--color-accent-cyan)]/5 blur-3xl pointer-events-none" />
            
            <div className="space-y-2">
              <label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-white block">
                Email Address
              </label>
              <input 
                id="email"
                type="email" 
                placeholder="admin@proxenglobal.com" 
                className="w-full px-4 py-3.5 bg-black/40 border border-white/5 rounded-xl text-sm focus:outline-none focus:border-[var(--color-accent-cyan)] focus:ring-1 focus:ring-[var(--color-accent-cyan)] transition-all placeholder:text-white/20 text-white"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-[10px] font-black uppercase tracking-widest text-white block">
                Password
              </label>
              <input 
                id="password"
                type="password" 
                placeholder="••••••••" 
                className="w-full px-4 py-3.5 bg-black/40 border border-white/5 rounded-xl text-sm focus:outline-none focus:border-[var(--color-accent-cyan)] focus:ring-1 focus:ring-[var(--color-accent-cyan)] transition-all placeholder:text-white/20 text-white"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
            </div>

            <button 
              type="submit" 
              className="w-full py-4 px-6 bg-[var(--color-accent-cyan)] text-black rounded-xl text-xs font-bold uppercase tracking-[0.2em] hover:bg-black hover:text-[var(--color-accent-cyan)] border border-[var(--color-accent-cyan)] transition-all flex items-center justify-center gap-3 mt-8 glow-cyan cursor-pointer"
              disabled={isLoading}
            >
              {isLoading ? <Loader2 className="animate-spin" size={16} /> : null}
              {isLoading ? 'Verifying Coordinates...' : 'Establish Access'}
            </button>
          </form>

          <div className="mt-12 text-center select-none">
            <p className="text-[9px] uppercase tracking-[0.25em] text-[var(--color-secondary)] font-black">
              Restricted Area • Authorized Personnel Only
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
