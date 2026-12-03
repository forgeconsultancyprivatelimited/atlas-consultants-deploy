import React, { useState } from 'react';
import { PageId, InsightArticle } from '../types';
import { INSIGHTS } from '../data/content';
import { ArrowRight, BookOpen, Clock, Compass, Search, Tag, X } from 'lucide-react';

interface InsightsViewProps {
  onNavigate: (page: PageId) => void;
  onOpenContact: () => void;
}

export const InsightsView: React.FC<InsightsViewProps> = ({
  onNavigate,
  onOpenContact,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeArticle, setActiveArticle] = useState<InsightArticle | null>(null);

  const categories = ['All', 'Strategy', 'Creativity', 'Transformation', 'Perspective'];

  const filteredArticles = INSIGHTS.filter((article) => {
    const matchesCat = selectedCategory === 'All' || article.category === selectedCategory;
    const matchesSearch = 
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.keyTakeaway.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="w-full bg-[#08090C] min-h-screen">
      {/* Hero Header */}
      <section className="py-20 md:py-28 border-b border-[#303744]/40 atlas-grid-bg relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="max-w-3xl space-y-6">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] flex items-center gap-2">
              <BookOpen size={14} />
              <span>PERSPECTIVES & ESSAYS</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-[1.08] text-balance">
              Strategic intelligence. <br />
              <span className="text-[#C7A45A]">Critical thinking.</span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 leading-relaxed">
              Analytical essays, executive frameworks, and contrarian perspectives on business 
              growth, organizational architecture, and digital transformation.
            </p>

            {/* Search and Filters */}
            <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              {/* Search input */}
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search insights by topic or keyword..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#171A20] border border-[#303744] rounded-lg pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#C7A45A] transition-colors"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Category tabs */}
              <div className="flex items-center gap-1.5 p-1 bg-[#171A20] border border-[#303744]/60 rounded-lg overflow-x-auto">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-[#123B73] text-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="py-20 border-b border-[#303744]/40">
        <div className="max-w-7xl mx-auto px-6">
          {filteredArticles.length === 0 ? (
            <div className="text-center py-20 bg-[#171A20] rounded-xl border border-[#303744]">
              <p className="text-slate-300 text-sm">No insights matching your criteria.</p>
              <button
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="mt-3 text-xs text-[#C7A45A] hover:underline"
              >
                Reset search filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {filteredArticles.map((article) => (
                <div
                  key={article.id}
                  onClick={() => setActiveArticle(article)}
                  className="bg-[#171A20] border border-[#303744]/60 hover:border-[#C7A45A]/50 rounded-xl p-8 flex flex-col justify-between transition-all cursor-pointer group shadow-lg"
                >
                  <div className="space-y-4">
                    {/* Unboxed metadata line */}
                    <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                      <span className="text-[#C7A45A] font-semibold">{article.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readTime}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.publishedDate}</span>
                    </div>

                    <h2 className="text-2xl font-bold text-white font-heading group-hover:text-[#C7A45A] transition-colors leading-snug">
                      {article.title}
                    </h2>

                    <p className="text-sm text-slate-300 leading-relaxed">
                      {article.summary}
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-[#303744]/40 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#C7A45A] flex items-center gap-1.5 group-hover:translate-x-1 transition-transform">
                      <span>Read Essay</span>
                      <ArrowRight size={13} />
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      THE ATLAS SYSTEM
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Full Article Modal / Reader Drawer */}
      {activeArticle && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-10 shadow-2xl relative">
            {/* Close Button */}
            <button
              onClick={() => setActiveArticle(null)}
              className="absolute top-6 right-6 p-2 rounded-lg bg-[#08090C] border border-[#303744] text-slate-400 hover:text-white transition-colors cursor-pointer"
              aria-label="Close article reader"
            >
              <X size={18} />
            </button>

            {/* Reader Header */}
            <div className="space-y-4 mb-8 pr-12">
              <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                <span className="text-[#C7A45A] font-semibold">{activeArticle.category}</span>
                <span aria-hidden="true">·</span>
                <span>{activeArticle.readTime}</span>
                <span aria-hidden="true">·</span>
                <span>{activeArticle.publishedDate}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading leading-tight">
                {activeArticle.title}
              </h1>

              <div className="p-4 bg-[#081D3A]/50 border border-[#123B73] rounded-lg text-xs">
                <span className="text-[#C7A45A] font-semibold block uppercase text-[10px] tracking-wider mb-1">
                  Executive Core Takeaway
                </span>
                <span className="text-white font-medium leading-relaxed">
                  {activeArticle.keyTakeaway}
                </span>
              </div>
            </div>

            {/* Body Prose */}
            <div className="space-y-5 text-sm sm:text-base text-slate-300 leading-relaxed">
              {activeArticle.fullContent.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            {/* Reader Footer */}
            <div className="mt-10 pt-6 border-t border-[#303744] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-slate-400 font-mono">
                PUBLISHED BY ATLAS CONSULTANTS · RESEARCH
              </div>
              <button
                onClick={() => {
                  setActiveArticle(null);
                  onOpenContact();
                }}
                className="w-full sm:w-auto px-5 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#C7A45A] text-[#08090C] hover:bg-[#d5b367] transition-colors rounded cursor-pointer"
              >
                Discuss This Strategy With Our Partners
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
