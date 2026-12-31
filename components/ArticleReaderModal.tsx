'use client';

import { useState } from 'react';
import {
  X,
  Calendar,
  Clock,
  MessageSquare,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Share2,
} from 'lucide-react';
import { BlogPost, BLOG_POSTS } from '@/lib/siteData';

interface ArticleReaderModalProps {
  post: BlogPost | null;
  onClose: () => void;
  onSelectPost: (post: BlogPost) => void;
}

export default function ArticleReaderModal({
  post,
  onClose,
  onSelectPost,
}: ArticleReaderModalProps) {
  const [comments, setComments] = useState<
    { name: string; date: string; comment: string }[]
  >([
    {
      name: 'Julian Henderson',
      date: 'October 19, 2026',
      comment:
        'The breakdown of tactile materials versus fleeting trends is spot on. Applying natural limestone and unvarnished timber completely transformed our Adelaide foothills living pavilion.',
    },
    {
      name: 'Sarah Lindqvist',
      date: 'October 20, 2026',
      comment:
        'Great perspective on spatial flow. Renown’s focus on walk-in sculleries and concealed mudrooms makes so much sense for active families.',
    },
  ]);

  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formWebsite, setFormWebsite] = useState('');
  const [formComment, setFormComment] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!post) return null;

  // Determine previous and next posts
  const currentIndex = BLOG_POSTS.findIndex((p) => p.id === post.id);
  const prevPost =
    currentIndex > 0 ? BLOG_POSTS[currentIndex - 1] : BLOG_POSTS[BLOG_POSTS.length - 1];
  const nextPost =
    currentIndex < BLOG_POSTS.length - 1 ? BLOG_POSTS[currentIndex + 1] : BLOG_POSTS[0];

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formEmail.trim() || !formComment.trim()) return;

    setComments((prev) => [
      ...prev,
      {
        name: formName,
        date: 'Just now',
        comment: formComment,
      },
    ]);
    setSubmitted(true);
    setFormComment('');
    setTimeout(() => setSubmitted(false), 4000);
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-white text-black rounded-2xl shadow-2xl border border-[#E5E5E5] overflow-hidden my-8 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-6 sm:px-8 py-5 border-b border-[#E5E5E5] bg-white shrink-0">
          <div>
            <div className="flex items-center gap-2 text-xs text-black/65">
              <span className="font-semibold text-[#7D141B]">
                {post.category}
              </span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {post.date}
              </span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {post.readTime}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-black mt-1.5 leading-snug">
              {post.title}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="p-2 text-black/60 hover:text-black hover:bg-black/5 rounded-lg transition-colors cursor-pointer"
              title="Copy link to article"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-black/60 hover:text-black hover:bg-black/5 rounded-lg transition-colors cursor-pointer"
              aria-label="Close article"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {copiedLink && (
          <div className="bg-[#7D141B] text-white text-xs py-1.5 px-4 text-center">
            Link copied to clipboard!
          </div>
        )}

        {/* Article Content */}
        <div className="p-6 sm:p-8 space-y-6 overflow-y-auto flex-1">
          {/* Article Lead */}
          <p className="text-lg text-black font-medium leading-relaxed italic border-l-2 border-[#7D141B] pl-4">
            {post.excerpt}
          </p>

          {/* Article Paragraphs */}
          <div className="space-y-4 text-base sm:text-[18px] text-black/80 leading-relaxed">
            {post.content.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          {/* Article Tags */}
          <div className="pt-4 border-t border-[#E5E5E5] flex flex-wrap items-center gap-2 text-xs text-black/70">
            <span className="font-semibold text-black">Tags:</span>
            {post.tags.map((tag, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 bg-white border border-[#E5E5E5] text-black/80 rounded-md font-medium"
              >
                #{tag}
              </span>
            ))}
          </div>

          {/* Post Navigation: Previous Post / Next Post */}
          <div className="pt-6 border-t border-[#E5E5E5]">
            <div className="text-xs uppercase tracking-wider font-semibold text-[#7D141B] mb-3">
              Post Navigation
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => onSelectPost(prevPost)}
                className="p-4 rounded-xl border border-[#E5E5E5] bg-white hover:border-[#7D141B] text-left transition-colors flex items-start gap-3 group cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-[#7D141B] mt-1 shrink-0 group-hover:-translate-x-1 transition-transform" />
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-black/55">
                    Previous Post
                  </span>
                  <p className="text-sm font-semibold text-black line-clamp-1 mt-0.5">
                    {prevPost.title}
                  </p>
                </div>
              </button>

              <button
                onClick={() => onSelectPost(nextPost)}
                className="p-4 rounded-xl border border-[#E5E5E5] bg-white hover:border-[#7D141B] text-right transition-colors flex items-start justify-end gap-3 group cursor-pointer"
              >
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-black/55">
                    Next Post
                  </span>
                  <p className="text-sm font-semibold text-black line-clamp-1 mt-0.5">
                    {nextPost.title}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#7D141B] mt-1 shrink-0 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Existing Comments */}
          <div className="pt-8 border-t border-[#E5E5E5] space-y-4">
            <div className="flex items-center gap-2 text-base font-bold text-black">
              <MessageSquare className="w-4 h-4 text-[#7D141B]" />
              <span>Discussion & Thoughts ({comments.length})</span>
            </div>

            <div className="space-y-3">
              {comments.map((c, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-white border border-[#E5E5E5] space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs text-black/60">
                    <span className="font-bold text-black">{c.name}</span>
                    <span>{c.date}</span>
                  </div>
                  <p className="text-sm text-black/75 leading-relaxed">
                    {c.comment}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Leave a Reply Form */}
          <div className="pt-6 border-t border-[#E5E5E5] space-y-4">
            <div>
              <h3 className="text-lg font-bold text-black">Leave a Reply</h3>
              <p className="text-xs text-black/60 mt-0.5">
                Your email address will not be published. Required fields are
                marked with an asterisk (*).
              </p>
            </div>

            {submitted ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-3 text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>
                  Thank you! Your reply has been submitted and posted to the
                  discussion.
                </span>
              </div>
            ) : (
              <form onSubmit={handleCommentSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-black mb-1">
                    Comment *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formComment}
                    onChange={(e) => setFormComment(e.target.value)}
                    placeholder="Write your thoughts on this design article..."
                    className="w-full px-4 py-2.5 text-sm bg-white border border-[#E5E5E5] rounded-lg text-black placeholder-black/40 focus:outline-none focus:border-[#7D141B]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-black mb-1">
                      Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E5] rounded-lg text-black placeholder-black/40 focus:outline-none focus:border-[#7D141B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-black mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      placeholder="Your email address"
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E5] rounded-lg text-black placeholder-black/40 focus:outline-none focus:border-[#7D141B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-black mb-1">
                      Website
                    </label>
                    <input
                      type="text"
                      value={formWebsite}
                      onChange={(e) => setFormWebsite(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E5] rounded-lg text-black placeholder-black/40 focus:outline-none focus:border-[#7D141B]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#7D141B] hover:bg-[#5E0F14] rounded-lg transition-colors cursor-pointer"
                >
                  Submit Comment
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 sm:px-8 py-3 bg-white border-t border-[#E5E5E5] flex items-center justify-between shrink-0 text-xs text-black/65">
          <span>The Renown Journal · Thought leadership in South Australia</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-black hover:bg-black/5 rounded-md transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
