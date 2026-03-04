import { createContext, useContext, useState, useEffect, ReactNode, FormEvent, FC } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useParams, Navigate } from 'react-router-dom';
import { Play, Lock, Shield, LogOut, User as UserIcon, Plus, Trash, Edit, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// --- Utils ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---
interface User {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
  is_subscribed: boolean;
}

interface Movie {
  id: number;
  title: string;
  description: string;
  genre: string;
  thumbnail_url: string;
  video_url?: string;
  price: number;
  is_premium: boolean;
  locked?: boolean;
}

// --- Auth Context ---
interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// --- Components ---

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="fixed top-0 w-full z-50 bg-black/80 backdrop-blur-md border-b border-white/10 px-6 py-4 flex justify-between items-center">
      <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-red-600 to-red-400 bg-clip-text text-transparent">
        STREAMVIBE
      </Link>
      <div className="flex items-center gap-6">
        {user ? (
          <>
            <Link to="/" className="text-sm font-medium hover:text-red-500 transition-colors">Home</Link>
            {user.role === 'admin' && (
              <Link to="/admin" className="flex items-center gap-2 text-sm font-medium text-yellow-500 hover:text-yellow-400">
                <Shield size={16} /> Admin
              </Link>
            )}
            <div className="flex items-center gap-4 border-l border-white/10 pl-6">
              <div className="flex flex-col items-end">
                <span className="text-xs font-semibold text-white/90">{user.name}</span>
                <span className="text-[10px] uppercase tracking-wider text-white/40">{user.role}</span>
              </div>
              <button 
                onClick={() => { logout(); navigate('/login'); }}
                className="p-2 hover:bg-white/5 rounded-full transition-colors text-white/60 hover:text-red-500"
              >
                <LogOut size={18} />
              </button>
            </div>
          </>
        ) : (
          <div className="flex gap-4">
            <Link to="/login" className="text-sm font-medium hover:text-red-500 transition-colors">Login</Link>
            <Link to="/register" className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg text-sm font-bold transition-all">Join Now</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

const MovieCard: FC<{ movie: Movie }> = ({ movie }) => {
  return (
    <Link to={`/movie/${movie.id}`} className="group relative block aspect-[16/9] overflow-hidden rounded-xl bg-zinc-900 border border-white/5 hover:border-red-500/50 transition-all duration-300">
      <img 
        src={movie.thumbnail_url} 
        alt={movie.title} 
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-80 group-hover:opacity-100"
        referrerPolicy="no-referrer"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-60 group-hover:opacity-90 transition-opacity" />
      <div className="absolute bottom-0 left-0 p-4 w-full">
        <div className="flex justify-between items-end">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-red-500 font-bold mb-1">{movie.genre}</p>
            <h3 className="text-lg font-bold leading-tight">{movie.title}</h3>
          </div>
          {movie.is_premium && (
            <div className="bg-yellow-500/20 text-yellow-500 p-1.5 rounded-lg backdrop-blur-sm">
              <Lock size={14} />
            </div>
          )}
        </div>
      </div>
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="bg-red-600 p-3 rounded-full shadow-xl shadow-red-600/20">
          <Play size={24} fill="currentColor" />
        </div>
      </div>
    </Link>
  );
};

// --- Pages ---

const Home = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const { token } = useAuth();

  useEffect(() => {
    fetch('/api/movies')
      .then(res => res.json())
      .then(data => setMovies(data));
  }, []);

  return (
    <div className="pt-24 px-6 pb-12">
      <header className="mb-12">
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter mb-4">UNLIMITED STORIES.</h1>
        <p className="text-white/60 max-w-xl">Stream the latest blockbusters, indie gems, and exclusive originals. Anytime, anywhere.</p>
      </header>

      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <span className="w-1 h-6 bg-red-600 rounded-full" />
            Trending Now
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {movies.map(movie => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      </section>
    </div>
  );
};

const MovieDetail = () => {
  const { id } = useParams();
  const { token, user } = useAuth();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchMovie = async () => {
    const res = await fetch(`/api/movies/${id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    setMovie(data);
    setLoading(false);
  };

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchMovie();
  }, [id, token]);

  const handlePurchase = async () => {
    await fetch(`/api/movies/${id}/purchase`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchMovie();
  };

  const handleSubscribe = async () => {
    await fetch(`/api/subscribe`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    // Update local user state or just re-fetch movie
    fetchMovie();
  };

  if (loading) return <div className="pt-32 text-center">Loading...</div>;
  if (!movie) return <div className="pt-32 text-center">Movie not found</div>;

  return (
    <div className="pt-20 min-h-screen bg-black">
      <div className="relative h-[60vh] w-full overflow-hidden">
        <img 
          src={movie.thumbnail_url} 
          className="w-full h-full object-cover opacity-40 blur-sm scale-105" 
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
        
        <div className="absolute inset-0 flex items-center justify-center px-6">
          <div className="max-w-4xl w-full grid md:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="aspect-[16/9] rounded-2xl overflow-hidden border border-white/10 shadow-2xl"
            >
              {movie.locked ? (
                <div className="w-full h-full bg-zinc-900 flex flex-col items-center justify-center gap-4 text-center p-8">
                  <div className="p-4 bg-red-600/20 text-red-500 rounded-full">
                    <Lock size={48} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2">Premium Content</h3>
                    <p className="text-sm text-white/60">This movie requires a subscription or a one-time purchase.</p>
                  </div>
                  <div className="flex flex-col w-full gap-3 mt-4">
                    <button 
                      onClick={handleSubscribe}
                      className="w-full bg-white text-black font-bold py-3 rounded-xl hover:bg-white/90 transition-colors"
                    >
                      Subscribe for $9.99/mo
                    </button>
                    <button 
                      onClick={handlePurchase}
                      className="w-full bg-zinc-800 text-white font-bold py-3 rounded-xl hover:bg-zinc-700 transition-colors"
                    >
                      Buy for ${movie.price}
                    </button>
                  </div>
                </div>
              ) : (
                <video 
                  src={movie.video_url} 
                  controls 
                  className="w-full h-full bg-black"
                  autoPlay
                />
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <p className="text-red-500 font-bold tracking-widest uppercase text-xs mb-2">{movie.genre}</p>
              <h1 className="text-4xl md:text-6xl font-black mb-4 tracking-tighter">{movie.title}</h1>
              <p className="text-white/60 text-lg mb-8 leading-relaxed">{movie.description}</p>
              
              {!movie.locked && (
                <div className="flex items-center gap-3 text-emerald-500 font-bold bg-emerald-500/10 w-fit px-4 py-2 rounded-full border border-emerald-500/20">
                  <CheckCircle size={18} />
                  <span>You have access to this content</span>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (data.token) {
      login(data.token, data.user);
      navigate('/');
    } else {
      alert(data.error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-zinc-900/50 p-8 rounded-3xl border border-white/5 backdrop-blur-xl"
      >
        <h2 className="text-3xl font-black mb-2 tracking-tight">Welcome Back.</h2>
        <p className="text-white/40 mb-8">Enter your credentials to access your library.</p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-white/40 mb-2">Email Address</label>
            <input 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)}
              className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 focus:border-red-500 outline-none transition-colors"
              placeholder="name@example.com"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-white/40 mb-2">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 focus:border-red-500 outline-none transition-colors"
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-xl transition-all mt-4">
            Sign In
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-white/40">
          New to StreamVibe? <Link to="/register" className="text-white font-bold hover:text-red-500">Create an account</Link>
        </p>
      </motion.div>
    </div>
  );
};

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();
    if (data.id) {
      navigate('/login');
    } else {
      alert(data.error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-zinc-900/50 p-8 rounded-3xl border border-white/5 backdrop-blur-xl"
      >
        <h2 className="text-3xl font-black mb-2 tracking-tight">Join the Vibe.</h2>
        <p className="text-white/40 mb-8">Start your unlimited streaming journey today.</p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-white/40 mb-2">Full Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={e => setName(e.target.value)}
              className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 focus:border-red-500 outline-none transition-colors"
              placeholder="John Doe"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-white/40 mb-2">Email Address</label>
            <input 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)}
              className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 focus:border-red-500 outline-none transition-colors"
              placeholder="name@example.com"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-white/40 mb-2">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 focus:border-red-500 outline-none transition-colors"
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-xl transition-all mt-4">
            Create Account
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-white/40">
          Already have an account? <Link to="/login" className="text-white font-bold hover:text-red-500">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
};

const AdminDashboard = () => {
  const { token, user } = useAuth();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newMovie, setNewMovie] = useState({
    title: '', description: '', genre: '', thumbnail_url: '', video_url: '', price: 0, is_premium: false
  });

  const fetchMovies = () => {
    fetch('/api/movies')
      .then(res => res.json())
      .then(data => setMovies(data));
  };

  useEffect(() => {
    fetchMovies();
  }, []);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    await fetch('/api/movies', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(newMovie)
    });
    setShowAdd(false);
    fetchMovies();
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this movie?')) return;
    await fetch(`/api/movies/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchMovies();
  };

  if (user?.role !== 'admin') return <Navigate to="/" />;

  return (
    <div className="pt-24 px-6 pb-12 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-4xl font-black tracking-tight">Admin Dashboard</h1>
          <p className="text-white/40">Manage your library and content.</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="bg-white text-black font-bold px-6 py-3 rounded-xl flex items-center gap-2 hover:bg-white/90 transition-colors"
        >
          <Plus size={20} /> Add Movie
        </button>
      </div>

      <div className="grid gap-4">
        {movies.map(movie => (
          <div key={movie.id} className="bg-zinc-900/50 border border-white/5 p-4 rounded-2xl flex items-center gap-6">
            <img src={movie.thumbnail_url} className="w-32 aspect-video object-cover rounded-lg" referrerPolicy="no-referrer" />
            <div className="flex-1">
              <h3 className="font-bold text-lg">{movie.title}</h3>
              <p className="text-sm text-white/40">{movie.genre} • ${movie.price} • {movie.is_premium ? 'Premium' : 'Free'}</p>
            </div>
            <div className="flex gap-2">
              <button className="p-2 hover:bg-white/5 rounded-lg text-white/60"><Edit size={18} /></button>
              <button onClick={() => handleDelete(movie.id)} className="p-2 hover:bg-red-500/10 rounded-lg text-red-500"><Trash size={18} /></button>
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {showAdd && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center px-6 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl bg-zinc-900 p-8 rounded-3xl border border-white/10"
            >
              <h2 className="text-2xl font-bold mb-6">Add New Movie</h2>
              <form onSubmit={handleAdd} className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold uppercase text-white/40 mb-1">Title</label>
                  <input type="text" value={newMovie.title} onChange={e => setNewMovie({...newMovie, title: e.target.value})} className="w-full bg-black border border-white/10 rounded-lg px-4 py-2" required />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold uppercase text-white/40 mb-1">Description</label>
                  <textarea value={newMovie.description} onChange={e => setNewMovie({...newMovie, description: e.target.value})} className="w-full bg-black border border-white/10 rounded-lg px-4 py-2" rows={3} required />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-white/40 mb-1">Genre</label>
                  <input type="text" value={newMovie.genre} onChange={e => setNewMovie({...newMovie, genre: e.target.value})} className="w-full bg-black border border-white/10 rounded-lg px-4 py-2" required />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-white/40 mb-1">Price</label>
                  <input type="number" value={newMovie.price} onChange={e => setNewMovie({...newMovie, price: parseFloat(e.target.value)})} className="w-full bg-black border border-white/10 rounded-lg px-4 py-2" required />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold uppercase text-white/40 mb-1">Thumbnail URL</label>
                  <input type="text" value={newMovie.thumbnail_url} onChange={e => setNewMovie({...newMovie, thumbnail_url: e.target.value})} className="w-full bg-black border border-white/10 rounded-lg px-4 py-2" required />
                </div>
                <div className="col-span-2">
i                  <label className="block text-xs font-bold uppercase text-white/40 mb-1">Video URL</label>
                  <input type="text" value={newMovie.video_url} onChange={e => setNewMovie({...newMovie, video_url: e.target.value})} className="w-full bg-black border border-white/10 rounded-lg px-4 py-2" required />
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" checked={newMovie.is_premium} onChange={e => setNewMovie({...newMovie, is_premium: e.target.checked})} />
                  <label className="text-sm">Premium Content</label>
                </div>
                <div className="col-span-2 flex gap-3 mt-4">
                  <button type="submit" className="flex-1 bg-red-600 font-bold py-3 rounded-xl">Save Movie</button>
                  <button type="button" onClick={() => setShowAdd(false)} className="flex-1 bg-zinc-800 font-bold py-3 rounded-xl">Cancel</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Main App ---

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-black text-white font-sans selection:bg-red-500/30">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/movie/:id" element={<MovieDetail />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}
