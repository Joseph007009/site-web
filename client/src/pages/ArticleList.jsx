import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import ArticleCard from '../components/ArticleCard.jsx';
import SearchBar from '../components/SearchBar.jsx';
import CategoryFilter from '../components/CategoryFilter.jsx';
import Loader from '../components/Loader.jsx';
import { ChevronLeft, ChevronRight, FileSearch } from 'lucide-react';
import useArticles from '../hooks/useArticles';

const TYPES = [
  { value: '', label: 'All' },
  { value: 'article', label: 'Articles' },
  { value: 'ctf-writeup', label: 'CTF Writeups' },
  { value: 'attack-analysis', label: 'Attack Analysis' },
];

export default function ArticleList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);

  const initialType = searchParams.get('type') || '';
  const initialSearch = searchParams.get('search') || '';
  const initialCategory = searchParams.get('category') || '';

  const { articles, loading, error, pagination, params, updateParams } = useArticles({
    type: initialType,
    search: initialSearch,
    category: initialCategory,
  });

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories)).catch(() => {});
  }, []);

  const handleSearch = (val) => {
    updateParams({ search: val, page: 1 });
    setSearchParams((prev) => { val ? prev.set('search', val) : prev.delete('search'); return prev; });
  };

  const handleType = (type) => {
    updateParams({ type, page: 1 });
    setSearchParams((prev) => { type ? prev.set('type', type) : prev.delete('type'); return prev; });
  };

  const handleCategory = (id) => {
    updateParams({ category: id, page: 1 });
    setSearchParams((prev) => { id ? prev.set('category', id) : prev.delete('category'); return prev; });
  };

  const handlePage = (p) => updateParams({ page: p });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-100 mb-1">Articles</h1>
        <p className="text-gray-400">Explore cybersecurity knowledge, CTF writeups, and attack analysis.</p>
      </div>

      {/* Filters */}
      <div className="space-y-4 mb-8">
        <SearchBar value={params.search || ''} onChange={handleSearch} />

        <div className="flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <button
              key={t.value}
              onClick={() => handleType(t.value)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium border transition-all duration-200 ${
                params.type === t.value
                  ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400'
                  : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600 hover:text-gray-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {categories.length > 0 && (
          <CategoryFilter categories={categories} selected={params.category || ''} onSelect={handleCategory} />
        )}
      </div>

      {/* Results count */}
      {!loading && (
        <p className="text-sm text-gray-500 mb-6">
          {pagination.total} article{pagination.total !== 1 ? 's' : ''} found
        </p>
      )}

      {/* Content */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader size="lg" text="Loading articles..." />
        </div>
      ) : error ? (
        <div className="text-center py-20 text-red-400">{error}</div>
      ) : articles.length === 0 ? (
        <div className="text-center py-20">
          <FileSearch className="w-12 h-12 text-gray-700 mx-auto mb-4" />
          <h3 className="text-gray-400 font-medium mb-1">No articles found</h3>
          <p className="text-gray-600 text-sm">Try adjusting your filters or search term.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((a) => <ArticleCard key={a._id} article={a} />)}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              <button
                onClick={() => handlePage(pagination.currentPage - 1)}
                disabled={pagination.currentPage === 1}
                className="p-2 rounded-lg border border-gray-700 text-gray-400 hover:text-gray-200 hover:border-gray-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: Math.min(pagination.totalPages, 7) }, (_, i) => {
                const page = i + 1;
                return (
                  <button
                    key={page}
                    onClick={() => handlePage(page)}
                    className={`px-3.5 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                      pagination.currentPage === page
                        ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400'
                        : 'border-gray-700 text-gray-400 hover:border-gray-600 hover:text-gray-200'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}
              <button
                onClick={() => handlePage(pagination.currentPage + 1)}
                disabled={pagination.currentPage === pagination.totalPages}
                className="p-2 rounded-lg border border-gray-700 text-gray-400 hover:text-gray-200 hover:border-gray-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
