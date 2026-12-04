import { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, FolderGit2, MessageSquare, LogOut, Menu, X, Users, Image as ImageIcon, Star, ArrowRightLeft, FileText } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import ThemeToggle from '../ui/ThemeToggle';
import LanguageSwitch from '../ui/LanguageSwitch';

const AdminLayout = () => {
  const { t } = useLanguage();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  // Verify Admin JWT on mount
  useEffect(() => {
    let active = true;
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin');
      return;
    }

    fetch('/api/auth/verify', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (active && res.status === 401) {
          localStorage.removeItem('adminToken');
          localStorage.removeItem('adminInfo');
          navigate('/admin');
        }
      })
      .catch(() => {
        // Keep current session if network request temporarily fails
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminInfo');
    navigate('/admin');
  };

  const navItems = [
    { key: 'dashboard', name: t('admin.layout.nav.dashboard'), path: '/admin/dashboard', icon: LayoutDashboard },
    { key: 'products', name: t('admin.layout.nav.products'), path: '/admin/products', icon: Package },
    { key: 'categories', name: t('admin.layout.nav.categories'), path: '/admin/categories', icon: FolderGit2 },
    { key: 'gallery', name: t('admin.layout.nav.gallery'), path: '/admin/gallery', icon: ImageIcon },
    { key: 'projects', name: t('admin.layout.nav.projects'), path: '/admin/projects', icon: FolderGit2 },
    { key: 'transformations', name: t('admin.layout.nav.transformations'), path: '/admin/transformations', icon: ArrowRightLeft },
    { key: 'testimonials', name: t('admin.layout.nav.testimonials'), path: '/admin/testimonials', icon: Star },
    { key: 'employees', name: t('admin.layout.nav.employees'), path: '/admin/employees', icon: Users },
    { key: 'blogs', name: t('admin.layout.nav.blogs'), path: '/admin/blogs', icon: FileText },
    { key: 'messages', name: t('admin.layout.nav.messages'), path: '/admin/messages', icon: MessageSquare },
  ];

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-[#110F0D] overflow-hidden">
      {/* Sidebar */}
      <aside className={`bg-gradient-to-b from-[#151515] to-[#0A0A0A] border-r border-gray-800 dark:border-white/10 text-white w-72 flex-shrink-0 transition-transform duration-500 ease-in-out z-30 ${isSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'} absolute md:relative h-full`}>
        <div className="h-24 flex items-center justify-between px-8 border-b border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-accent/20 rounded-full blur-[40px] -translate-y-1/2 translate-x-1/2"></div>
          <span className="text-2xl font-heading font-bold text-white relative z-10">RSV <span className="text-accent">{t('admin.layout.brandAccent')}</span></span>
          <button className="md:hidden text-gray-400 hover:text-white transition-colors relative z-10" onClick={() => setIsSidebarOpen(false)}>
            <X size={24} />
          </button>
        </div>
        
        <nav className="p-6 space-y-3 overflow-y-auto h-[calc(100vh-6rem)] custom-scrollbar">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 px-2">{t('admin.layout.menuLabel')}</p>
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.key}
                to={item.path}
                className={`flex items-center gap-4 px-5 py-3.5 rounded-xl transition-all duration-300 group ${
                  isActive 
                    ? 'bg-accent text-white shadow-lg shadow-accent/20 border border-accent/50' 
                    : 'text-gray-400 hover:bg-white/5 hover:text-white border border-transparent'
                }`}
              >
                <item.icon size={20} className={isActive ? 'text-white' : 'text-gray-400 group-hover:text-accent transition-colors'} />
                <span className="font-medium tracking-wide">{item.name}</span>
              </Link>
            );
          })}
          
          <div className="pt-8 mt-8 border-t border-white/10">
            <button 
              onClick={handleLogout}
              className="flex items-center gap-4 px-5 py-3.5 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-300 w-full border border-transparent hover:border-red-500/20 group"
            >
              <LogOut size={20} className="group-hover:scale-110 transition-transform" />
              <span className="font-medium tracking-wide">{t('admin.layout.logout')}</span>
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-bg relative">
        {/* Decorative Background Glow for Admin Area */}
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
              <p className="text-sm font-bold text-dark dark:text-[#F5EFE6] leading-tight">{t('admin.layout.superAdmin')}</p>
              <p className="text-xs text-gray-500 dark:text-[#A9A197] font-medium">{t('admin.layout.systemManager')}</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-tr from-accent to-primary rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-accent/20 border border-white/20 relative">
              SA
              <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white dark:border-[#161311] rounded-full"></span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-10 relative z-10">
          <Outlet />
        </main>
      </div>
      
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-10 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}
    </div>
  );
};

export default AdminLayout;

