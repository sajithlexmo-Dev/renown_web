'use client';

import { useState, useMemo } from 'react';
import {
  Search,
  Calendar,
  Clock,
  ArrowRight,
  MessageSquare,
} from 'lucide-react';
import PageHeroBanner from '@/components/PageHeroBanner';
import ArticleReaderModal from '@/components/ArticleReaderModal';
import { ScrollReveal } from '@/components/ScrollReveal';
import { BLOG_POSTS, BlogPost } from '@/lib/siteData';

const BLOG_CATEGORIES = [
  'All',
  'Design Trends',
  'Accessories',
  'Electrical & Lighting',
  'Home Appliance',
  'Power Tools',
  'Uncategorized',
  'Ware Accessories',
] as const;

export default function BlogPage() {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);

  const filteredPosts = useMemo(() => {
    return BLOG_POSTS.filter((post) => {
      const matchesCategory =
        activeCategory === 'All' || post.category === activeCategory;
      const matchesSearch =
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.tags.some((t) =>
          t.toLowerCase().includes(searchQuery.toLowerCase())
        );
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  return (
    <div className="space-y-16 pb-24 bg-white text-black">
      {/* 0. PAGE HERO BANNER WITH PAGE NAME & BREADCRUMBS */}
      <PageHeroBanner
        title="Renown Journal"
        breadcrumbLabel="Journal"
        imageSrc="/images/process_step_02_design.jpg"
        imageAlt="The Renown Journal"
      />

      {/* 1. HEADER */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 space-y-4">
        <ScrollReveal className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#7D141B]">
            <span>The Renown Journal</span>
            <span aria-hidden="true">·</span>
            <span>Ideas, Insights & Inspiration</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-black tracking-tight max-w-3xl">
            Ideas, Insights &{' '}
            <span className="text-[#7D141B]">Inspiration</span>
          </h2>

          <p className="text-base sm:text-[18px] text-black/75 leading-relaxed max-w-3xl">
            Design is always evolving and so are we. Our journal shares practical
            insights, emerging trends, and thoughtful ideas to help you make
            confident decisions about your home or development in South Australia.
          </p>
        </ScrollReveal>
      </section>

      {/* 2. SEARCH & CATEGORY BAR */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 space-y-6">
        <ScrollReveal delay={0.08}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-white rounded-2xl border border-[#E5E5E5]">
          {/* Categories */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {BLOG_CATEGORIES.map((cat) => {
              const isSelected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#7D141B] text-white shadow-xs'
                      : 'text-black/75 hover:text-[#7D141B] hover:bg-black/5'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Search Bar */}
          <div className="relative min-w-[260px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-black/45" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles & topics..."
              className="w-full pl-10 pr-4 py-2.5 text-xs bg-white border border-[#E5E5E5] rounded-xl text-black placeholder-black/40 focus:outline-none focus:border-[#7D141B]"
            />
          </div>
          </div>
        </ScrollReveal>

        <div className="flex items-center justify-between text-xs text-black/60 px-1">
          <p>
            Showing <strong className="text-black">{filteredPosts.length}</strong> journal articles
            {activeCategory !== 'All' && ` in ${activeCategory}`}
          </p>
          {(activeCategory !== 'All' || searchQuery) && (
            <button
              onClick={() => {
                setActiveCategory('All');
                setSearchQuery('');
              }}
              className="text-[#7D141B] font-semibold hover:underline cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* 3. ARTICLES GRID */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8">
        {filteredPosts.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-[#E5E5E5] space-y-3">
            <p className="text-base sm:text-[18px] text-black/75">
              No articles found matching &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
              }}
              className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white bg-[#7D141B] rounded-lg cursor-pointer"
            >
              Reset Search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPosts.map((post, idx) => (
              <ScrollReveal key={post.id} delay={(idx % 3) * 0.08} amount={0.08}>
                <article className="bg-white rounded-2xl border border-[#E5E5E5] p-7 space-y-5 hover:border-[#7D141B] hover:shadow-lg transition-all flex flex-col justify-between h-full group">
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between text-xs text-black/60">
                    <span className="font-semibold text-[#7D141B]">
                      {post.category}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {post.readTime}
                    </span>
                  </div>

                  <h3
                    onClick={() => setSelectedPost(post)}
                    className="text-xl font-bold text-black group-hover:text-[#7D141B] transition-colors leading-snug cursor-pointer"
                  >
                    {post.title}
                  </h3>

                  <div className="flex items-center gap-1.5 text-xs text-black/60">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{post.date}</span>
                  </div>

                  <p className="text-base sm:text-[18px] text-black/75 line-clamp-3 leading-relaxed">
                    {post.excerpt}
                  </p>

                  <div className="pt-2 flex flex-wrap gap-1.5">
                    {post.tags.slice(0, 3).map((t, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] text-black/70 bg-white border border-[#E5E5E5] px-2 py-0.5 rounded-md"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E5E5E5] flex items-center justify-between">
                  <button
                    onClick={() => setSelectedPost(post)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-black group-hover:text-[#7D141B] transition-colors cursor-pointer"
                  >
                    <span>Read More</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-center gap-1 text-xs text-black/60">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{post.commentsCount}</span>
                  </div>
                </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        )}
      </section>

      {/* Reader Modal */}
      <ArticleReaderModal
        post={selectedPost}
        onClose={() => setSelectedPost(null)}
        onSelectPost={(newPost) => setSelectedPost(newPost)}
      />
    </div>
  );
}
