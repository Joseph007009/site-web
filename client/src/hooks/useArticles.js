import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';

export default function useArticles(initialParams = {}) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
    currentPage: 1,
  });
  const [params, setParams] = useState({ page: 1, limit: 12, ...initialParams });

  const fetchArticles = useCallback(async (queryParams) => {
    setLoading(true);
    setError(null);
    try {
      const cleanParams = {};
      Object.entries(queryParams).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') cleanParams[k] = v;
      });
      const { data } = await api.get('/articles', { params: cleanParams });
      setArticles(data.articles);
      setPagination({
        total: data.total,
        totalPages: data.totalPages,
        currentPage: data.currentPage,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load articles');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchArticles(params);
  }, [params, fetchArticles]);

  const updateParams = useCallback((newParams) => {
    setParams((prev) => ({ ...prev, ...newParams, page: newParams.page || 1 }));
  }, []);

  return { articles, loading, error, pagination, params, updateParams, refetch: () => fetchArticles(params) };
}
