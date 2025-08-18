'use client';

import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';

interface UseDataLoaderOptions {
  endpoint: string;
  pageSize?: number;
  initialPage?: number;
  initialFilters?: Record<string, any>;
  debounceMs?: number;
}

interface DataState<T> {
  data: T[];
  loading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  totalItems: number;
  filters: Record<string, any>;
}

export function useDataLoader<T>(options: UseDataLoaderOptions) {
  const {
    endpoint,
    pageSize = 10,
    initialPage = 1,
    initialFilters = {},
    debounceMs = 300
  } = options;
  
  const [state, setState] = useState<DataState<T>>({
    data: [],
    loading: false,
    error: null,
    page: initialPage,
    totalPages: 0,
    totalItems: 0,
    filters: initialFilters
  });
  
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);
  
  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, debounceMs);
    
    return () => {
      clearTimeout(timer);
    };
  }, [searchTerm, debounceMs]);
  
  // Load data function
  const loadData = useCallback(async (page: number, filters: Record<string, any> = {}) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      // Build query parameters
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('limit', pageSize.toString());
      
      // Add search term if exists
      if (debouncedSearchTerm) {
        params.append('search', debouncedSearchTerm);
      }
      
      // Add filters
      Object.keys(filters).forEach(key => {
        if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
          params.append(key, filters[key]);
        }
      });
      
      const response = await api.get(`${endpoint}?${params.toString()}`);
      
      setState(prev => ({
        ...prev,
        data: response.data.data || response.data,
        loading: false,
        page: response.data.pagination?.page || page,
        totalPages: response.data.pagination?.pages || 1,
        totalItems: response.data.pagination?.total || response.data.length || 0
      }));
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        data: [],
        loading: false,
        error: error.response?.data?.message || error.message || 'Error al cargar los datos'
      }));
    }
  }, [endpoint, pageSize, debouncedSearchTerm]);
  
  // Load data when page, filters or search term changes
  useEffect(() => {
    loadData(state.page, state.filters);
  }, [loadData, state.page, state.filters]);
  
  // Set filter
  const setFilter = (key: string, value: any) => {
    setState(prev => ({
      ...prev,
      filters: {
        ...prev.filters,
        [key]: value
      },
      page: 1 // Reset to first page when filter changes
    }));
  };
  
  // Set filters
  const setFilters = (filters: Record<string, any>) => {
    setState(prev => ({
      ...prev,
      filters,
      page: 1 // Reset to first page when filters change
    }));
  };
  
  // Clear filters
  const clearFilters = () => {
    setState(prev => ({
      ...prev,
      filters: {},
      page: 1
    }));
    setSearchTerm('');
  };
  
  // Go to page
  const goToPage = (page: number) => {
    setState(prev => ({
      ...prev,
      page: Math.max(1, Math.min(page, prev.totalPages))
    }));
  };
  
  // Refresh data
  const refresh = () => {
    loadData(state.page, state.filters);
  };
  
  return {
    // Data
    data: state.data,
    loading: state.loading,
    error: state.error,
    
    // Pagination
    page: state.page,
    totalPages: state.totalPages,
    totalItems: state.totalItems,
    goToPage,
    
    // Search
    searchTerm,
    setSearchTerm,
    debouncedSearchTerm,
    
    // Filters
    filters: state.filters,
    setFilter,
    setFilters,
    clearFilters,
    
    // Actions
    refresh
  };
}