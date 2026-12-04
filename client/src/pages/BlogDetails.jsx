import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { Calendar, ArrowLeft, Share2, Tag, Eye } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useLanguage } from '../context/LanguageContext';
import { emitSeoOverride } from '../components/seo/SeoManager';

const createNormalizedHeadingComponents = (content = '') => {
  const levels = [];
  for (const match of String(content).matchAll(/^\s*(#{1,6})\s+\S/gm)) {
    levels.push(match[1].length);
  }
  const minLevel = levels.length ? Math.min(...levels) : 2;
  const shift = 2 - minLevel;
  const mapHeading = (lvl) => {
    const Tag = `h${Math.min(6, Math.max(2, lvl + shift))}`;
    return ({ children }) => <Tag>{children}</Tag>;
  };
  return {
    h1: mapHeading(1),
    h2: mapHeading(2),
    h3: mapHeading(3),
    h4: mapHeading(4),
    h5: mapHeading(5),
    h6: mapHeading(6),
  };
};

const BlogDetails = () => {
  const { t, language } = useLanguage();
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Scroll to top on load
    window.scrollTo(0, 0);

    const fetchBlog = async () => {
      try {
        const res = await fetch(`/api/blogs/${id}`);
        const data = await res.json();
        
        if (data.success) {
          const loadedBlog = data.data;
          setBlog(loadedBlog);
          const cleanDesc =
            loadedBlog.excerpt ||
            (loadedBlog.content ? loadedBlog.content.replace(/[#*_`>[\]]/g, '').slice(0, 155).trim() : '');
          emitSeoOverride({
            pathname: location.pathname,
            title: `${loadedBlog.title} | ${t('common.brandFull')}`,
            description: cleanDesc || t('seo.blogDetails'),
            image: loadedBlog.coverImage || loadedBlog.image,
            type: 'article',
          });
        } else {
          // Redirect to blogs if not found
          navigate('/blogs');
        }
      } catch (error) {
        console.error('Failed to fetch blog details', error);
        navigate('/blogs');
      } finally {
        setLoading(false);
      }
    };
    
    fetchBlog();
  }, [id, navigate, location.pathname, t]);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: blog?.title,
        text: blog?.excerpt,
        url: window.location.href,
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert(t('blogs.linkCopied'));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex justify-center items-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary dark:border-accent"></div>
      </div>
    );
  }

  if (!blog) return null;

  return (
    <div className="bg-bg min-h-screen pb-20 pt-32">
      <div className="container mx-auto px-6 md:px-12 max-w-4xl">
        {/* Back Button */}
        <Link 
          to="/blogs" 
          className="inline-flex items-center gap-2 text-gray-500 dark:text-[#A9A197] hover:text-primary dark:hover:text-accent transition-colors font-medium mb-8 group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          {t('blogs.backToAll')}
        </Link>

        {/* Header */}
        <header className="mb-12">
          <div className="flex flex-wrap gap-3 mb-6">
            {blog.tags?.map(tag => (
              <span key={tag} className="text-xs font-bold tracking-widest uppercase text-accent bg-accent/10 px-3 py-1.5 rounded-lg">
                {tag}
              </span>
            ))}
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold text-dark dark:text-[#F5EFE6] leading-tight mb-8">
            {blog.title}
          </h1>
          
          <div className="flex flex-wrap items-center justify-between gap-4 border-y border-gray-200 dark:border-white/10 py-4">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 text-gray-500 dark:text-[#B5ADA3] font-medium">
                <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-[#241F1B] flex items-center justify-center text-gray-600 dark:text-[#F5EFE6] font-bold">
                  {blog.author ? blog.author.charAt(0) : 'A'}
                </div>
                <span>{blog.author || t('blogs.authorFallback')}</span>
              </div>
              
              <div className="flex items-center gap-2 text-gray-400 dark:text-[#9C9389] text-sm">
                <Calendar size={16} />
                {new Date(blog.createdAt).toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1 text-gray-400 dark:text-[#9C9389] text-sm">
                <Eye size={16} />
                {blog.views} {t('blogs.views')}
              </div>
              <button 
                onClick={handleShare}
                className="w-10 h-10 rounded-full bg-gray-100 dark:bg-[#241F1B] flex items-center justify-center text-gray-500 dark:text-[#D4CCC2] hover:bg-primary dark:hover:bg-accent hover:text-white dark:hover:text-dark transition-all shadow-sm"
                title={t('blogs.shareArticle')}
              >
                <Share2 size={18} />
              </button>
            </div>
          </div>
        </header>

        {/* Cover Image */}
        {(blog.coverImage || blog.image) && (
          <div className="rounded-3xl overflow-hidden shadow-lg dark:shadow-black/50 mb-12 bg-white dark:bg-[#1B1714]">
            <img 
              src={blog.coverImage || blog.image} 
              alt={blog.title} 
              decoding="async"
              className="w-full h-auto max-h-[600px] object-cover"
            />
          </div>
        )}

        {/* Content */}
        <article className="prose prose-lg prose-gray dark:prose-invert max-w-none prose-headings:font-heading prose-headings:font-bold prose-h1:text-4xl prose-h2:text-3xl prose-h3:text-2xl prose-a:text-primary dark:prose-a:text-accent hover:prose-a:text-accent dark:hover:prose-a:text-white prose-img:rounded-2xl">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={createNormalizedHeadingComponents(blog.content)}
          >
            {blog.content}
          </ReactMarkdown>
        </article>

        {/* Footer Tags */}
        {blog.tags && blog.tags.length > 0 && (
          <div className="mt-16 pt-8 border-t border-gray-200 dark:border-white/10 flex items-center gap-4">
            <Tag className="text-gray-400 dark:text-[#9C9389]" />
            <div className="flex flex-wrap gap-2">
              {blog.tags.map(tag => (
                <span key={tag} className="px-4 py-2 bg-gray-100 dark:bg-[#241F1B] text-gray-600 dark:text-[#D4CCC2] rounded-full text-sm font-medium hover:bg-gray-200 dark:hover:bg-white/10 transition-colors cursor-pointer">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BlogDetails;
