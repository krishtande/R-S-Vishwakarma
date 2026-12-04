import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Calendar, User, ArrowRight } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import { useLanguage } from '../context/LanguageContext';

const fallbackBlogs = [
  {
    _id: 'b1',
    title: 'The Art of Choosing the Right Wood: Teak vs Oak vs Sheesham',
    author: 'R.S. Vishwakarma',
    readTime: '5 min read',
    createdAt: '2026-02-15T10:00:00.000Z',
    image: 'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=1200&q=80',
    excerpt: 'Discover the distinct qualities, grains, and durability profiles of popular hardwoods used in bespoke architectural furniture.'
  },
  {
    _id: 'b2',
    title: 'Modern Modular Kitchens: Combining Plywood Strength with Acrylic Polish',
    author: 'Amit Kumar',
    readTime: '4 min read',
    createdAt: '2026-03-01T10:00:00.000Z',
    image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80',
    excerpt: 'How modern material engineering creates high-moisture resistant kitchens with glass-like reflective surfaces.'
  }
];

const Blogs = () => {
  const { t, language } = useLanguage();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Scroll to top
    window.scrollTo(0, 0);

    const fetchBlogs = async () => {
      try {
        const res = await fetch('/api/blogs');
        const data = await res.json();
        if (data.success && data.data && data.data.length > 0) {
          setBlogs(data.data);
        } else {
          setBlogs(fallbackBlogs);
        }
      } catch (error) {
        console.warn('Failed to fetch blogs, using fallback', error);
        setBlogs(fallbackBlogs);
      } finally {
        setLoading(false);
      }
    };
    
    fetchBlogs();
  }, []);

  return (
    <div className="bg-bg min-h-screen pb-20">
      <PageHeader 
        title={t('blogs.pageTitle')} 
        subtitle={t('blogs.pageSubtitle')}
        image="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80"
      />

      <div className="container mx-auto px-6 md:px-12 mt-20">
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary dark:border-accent"></div>
          </div>
        ) : blogs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {blogs.map((blog, index) => {
              const title = blog._id ? t(`blogs.fallbackBlogs.${blog._id}.title`, blog.title) : blog.title;
              const excerpt = blog._id ? t(`blogs.fallbackBlogs.${blog._id}.excerpt`, blog.excerpt) : blog.excerpt;
              const author = blog._id
                ? t(`blogs.fallbackBlogs.${blog._id}.author`, blog.author || t('blogs.authorFallback'))
                : blog.author || t('blogs.authorFallback');
              return (
                <div 
                  key={blog._id} 
                  className="bg-white dark:bg-[#1B1714] rounded-3xl overflow-hidden shadow-sm dark:shadow-black/40 border border-gray-100 dark:border-white/10 group hover:shadow-xl transition-all duration-500 flex flex-col"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="relative h-64 overflow-hidden">
                    {(blog.coverImage || blog.image) ? (
                      <img 
                        src={blog.coverImage || blog.image} 
                        alt={title} 
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-100 dark:bg-[#241F1B] flex items-center justify-center">
                        <BookOpen size={48} className="text-gray-300 dark:text-white/20" />
                      </div>
                    )}
                    <div className="absolute top-4 left-4 bg-white/90 dark:bg-[#1B1714]/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-primary dark:text-accent flex items-center gap-1 shadow-sm border border-transparent dark:border-white/10">
                      <Calendar size={12} />
                      {new Date(blog.createdAt).toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                  </div>
                  
                  <div className="p-8 flex flex-col flex-grow">
                    <div className="flex gap-2 mb-4 flex-wrap">
                      {blog.tags?.slice(0, 2).map(tag => (
                        <span key={tag} className="text-xs font-bold tracking-widest uppercase text-accent bg-accent/10 px-2 py-1 rounded-md">
                          {tag}
                        </span>
                      ))}
                    </div>
                    
                    <Link to={`/blogs/${blog.slug || blog._id}`} className="inline-block">
                      <h2 className="text-2xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-4 leading-tight group-hover:text-primary dark:group-hover:text-accent transition-colors line-clamp-2">
                        {title}
                      </h2>
                    </Link>
                    
                    <p className="text-gray-500 dark:text-[#A9A197] mb-6 line-clamp-3 leading-relaxed font-light">
                      {excerpt}
                    </p>
                    
                    <div className="mt-auto pt-6 border-t border-gray-100 dark:border-white/10 flex justify-between items-center">
                      <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-[#A9A197] font-medium">
                        <User size={16} className="text-gray-400 dark:text-[#8E857B]" />
                        {author}
                      </div>
                      
                      <Link 
                        to={`/blogs/${blog.slug || blog._id}`} 
                        className="flex items-center gap-1 text-sm font-bold text-dark dark:text-[#F5EFE6] group-hover:text-primary dark:group-hover:text-accent transition-colors"
                      >
                        {t('blogs.readMore')} <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20 bg-white dark:bg-[#1B1714] rounded-3xl border border-gray-100 dark:border-white/10 shadow-sm">
            <BookOpen size={64} className="mx-auto text-gray-200 dark:text-white/15 mb-4" />
            <h2 className="text-2xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-2">{t('blogs.noArticlesTitle')}</h2>
            <p className="text-gray-500 dark:text-[#A9A197] max-w-md mx-auto">{t('blogs.noArticlesSubtitle')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Blogs;
