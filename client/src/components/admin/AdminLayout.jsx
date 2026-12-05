import { Suspense, useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Wrench,
  Package,
  FolderGit2,
  MessageSquare,
  LogOut,
  Menu,
  X,
  Users,
  Image as ImageIcon,
  Star,
  ArrowRightLeft,
  FileText,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { getApiUrl, parseJsonSafe } from '../../utils/adminApi';
import ThemeToggle from '../ui/ThemeToggle';
import LanguageSwitch from '../ui/LanguageSwitch';

const AdminLayout = () => {
  const { t } = useLanguage();
  const [isSidebarOpen, setIsSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [authState, setAuthState] = useState('checking'); // 'checking' | 'authenticated'
  const [adminUser, setAdminUser] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Strictly verify HttpOnly session cookie on mount before rendering admin workspace (uses 200 config check to prevent 401 console noise)
  useEffect(() => {
    let active = true;

    fetch(getApiUrl('/api/auth/config'), {
      credentials: 'include',
    })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          navigate('/admin', { replace: true });
          return;
        }
        const data = await parseJsonSafe(res);
        if (active && data?.success && data.authenticated && data.user) {
          setAdminUser(data.user);
          setAuthState('authenticated');
        } else if (active) {
          navigate('/admin', { replace: true });
        }
      })
      .catch(() => {
        if (active) {
          navigate('/admin', { replace: true });
        }
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await fetch(getApiUrl('/api/auth/logout'), {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // Proceed to login screen even if network request fails
    }
    navigate('/admin', { replace: true });
  };

  if (authState !== 'authenticated') {
    return (
      <div className="min-h-screen bg-bg flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-accent/20 border-t-accent animate-spin" />
        <p className="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-[#A9A197]">
          Verifying Session...
        </p>
      </div>
    );
  }

  const navItems = [
    { key: 'dashboard', name: t('admin.layout.nav.dashboard'), path: '/admin/dashboard', icon: LayoutDashboard },
    { key: 'services', name: t('admin.layout.nav.services'), path: '/admin/services', icon: Wrench },
    { key: 'projects', name: t('admin.layout.nav.projects'), path: '/admin/projects', icon: FolderGit2 },
    { key: 'messages', name: t('admin.layout.nav.messages'), path: '/admin/messages', icon: MessageSquare },
    { key: 'products', name: t('admin.layout.nav.products'), path: '/admin/products', icon: Package },
    { key: 'categories', name: t('admin.layout.nav.categories'), path: '/admin/categories', icon: FolderGit2 },
    { key: 'gallery', name: t('admin.layout.nav.gallery'), path: '/admin/gallery', icon: ImageIcon },
    { key: 'transformations', name: t('admin.layout.nav.transformations'), path: '/admin/transformations', icon: ArrowRightLeft },
    { key: 'testimonials', name: t('admin.layout.nav.testimonials'), path: '/admin/testimonials', icon: Star },
    { key: 'employees', name: t('admin.layout.nav.employees'), path: '/admin/employees', icon: Users },
    { key: 'blogs', name: t('admin.layout.nav.blogs'), path: '/admin/blogs', icon: FileText },
    { key: 'security', name: t('admin.layout.nav.security'), path: '/admin/security', icon: ShieldCheck },
  ];

  const initials = (adminUser?.name || adminUser?.username || 'SA')
    .split(/\s+/)
    .map((w) => w.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-[#110F0D] overflow-hidden">
      {/* Mobile Sidebar Backdrop */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-[25] md:hidden"
          onClick={() => setIsSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`bg-gradient-to-b from-[#151515] to-[#0A0A0A] border-r border-gray-800 dark:border-white/10 text-white w-72 flex-shrink-0 transition-transform duration-500 ease-in-out z-30 ${
          isSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        } absolute md:relative h-full`}
      >
        <div className="h-24 flex items-center justify-between px-8 border-b border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-accent/20 rounded-full blur-[40px] -translate-y-1/2 translate-x-1/2"></div>
          <span className="text-2xl font-heading font-bold text-white relative z-10">
            RSV <span className="text-accent">{t('admin.layout.brandAccent')}</span>
          </span>
          <button
            className="md:hidden text-gray-400 hover:text-white transition-colors relative z-10"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X size={24} />
          </button>
        </div>

        <nav className="p-6 space-y-2.5 overflow-y-auto h-[calc(100vh-6rem)] custom-scrollbar">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 px-2">
            {t('admin.layout.menuLabel')}
          </p>
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.key}
                to={item.path}
                onClick={() => {
                  if (typeof window !== 'undefined' && window.innerWidth < 768) {
                    setIsSidebarOpen(false);
                  }
                }}
                className={`flex items-center gap-4 px-5 py-3 rounded-xl transition-all duration-300 group ${
                  isActive
                    ? 'bg-accent text-white shadow-lg shadow-accent/20 border border-accent/50'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white border border-transparent'
                }`}
              >
                <item.icon
                  size={20}
                  className={isActive ? 'text-white' : 'text-gray-400 group-hover:text-accent transition-colors'}
                />
                <span className="font-medium tracking-wide">{item.name}</span>
              </Link>
            );
          })}

          <div className="pt-6 mt-6 border-t border-white/10">
            <button
              onClick={handleLogout}
              className="flex items-center gap-4 px-5 py-3.5 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-300 w-full border border-transparent hover:border-red-500/20 group cursor-pointer"
            >
              <LogOut size={20} className="group-hover:scale-110 transition-transform" />
              <span className="font-medium tracking-wide">{t('admin.layout.logout')}</span>
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-bg relative">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[120px] pointer-events-none"></div>

        {/* Header */}
        <header className="h-24 bg-white/70 dark:bg-[#161311]/85 backdrop-blur-xl border-b border-gray-100 dark:border-white/10 flex items-center px-4 sm:px-8 z-20 flex-shrink-0 sticky top-0">
          <button
            className="text-gray-500 dark:text-[#A9A197] hover:text-dark dark:hover:text-[#F5EFE6] focus:outline-none md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>

          <div className="ml-auto flex items-center gap-3 sm:gap-5">
            <div className="flex items-center gap-2">
              <ThemeToggle isSolid />
              <LanguageSwitch isSolid />
            </div>
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-dark dark:text-[#F5EFE6] leading-tight">
                {adminUser?.name || t('admin.layout.superAdmin')}
              </p>
              <p className="text-xs text-gray-500 dark:text-[#A9A197] font-medium">
                {adminUser?.username || t('admin.layout.systemManager')}
              </p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-tr from-accent to-primary rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-accent/20 border border-white/20 relative">
              {initials}
              <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white dark:border-[#161311] rounded-full"></span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-10 relative">
          <Suspense
            fallback={
              <div className="flex items-center justify-center h-64">
                <div className="w-10 h-10 rounded-full border-4 border-accent/20 border-t-accent animate-spin" />
              </div>
            }
          >
            <Outlet context={{ adminUser }} />
          </Suspense>
        </main>
      </div>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-20 md:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}
    </div>
  );
};

export default AdminLayout;
