'use client';

import { useState, useEffect, useMemo } from 'react';

interface SearchFilterOptions {
  debounceMs?: number;
}

export function useSearchFilter<T>(
  data: T[],
  searchFields: (keyof T)[],
  options: SearchFilterOptions = {}
) {
  const { debounceMs = 300 } = options;
  
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  
  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, debounceMs);
    
    return () => {
      clearTimeout(timer);
    };
  }, [searchTerm, debounceMs]);
  
  // Filter data based on search term and filters
  const filteredData = useMemo(() => {
    let result = [...data];
    
    // Apply search filter
    if (debouncedSearchTerm) {
      const searchTermLower = debouncedSearchTerm.toLowerCase();
      result = result.filter(item => 
        searchFields.some(field => {
          const value = item[field];
          if (typeof value === 'string') {
            return value.toLowerCase().includes(searchTermLower);
          }
          if (typeof value === 'number') {
            return value.toString().includes(searchTermLower);
          }
          return false;
        })
      );
    }
    
    // Apply additional filters
    Object.keys(filters).forEach(key => {
      const filterValue = filters[key];
      if (filterValue !== undefined && filterValue !== null && filterValue !== '') {
        result = result.filter(item => {
          const itemValue = item[key as keyof T];
          if (typeof itemValue === 'string' && typeof filterValue === 'string') {
            return itemValue.toLowerCase().includes(filterValue.toLowerCase());
          }
          return itemValue === filterValue;
        });
      }
    });
    
    return result;
  }, [data, debouncedSearchTerm, filters, searchFields]);
  
  // Sort data
  const sortedData = useMemo(() => {
    if (!sortConfig) return filteredData;
    
    return [...filteredData].sort((a, b) => {
      const aValue = a[sortConfig.key as keyof T];
      const bValue = b[sortConfig.key as keyof T];
      
      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }, [filteredData, sortConfig]);
  
  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };
  
  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };
  
  const clearFilters = () => {
    setSearchTerm('');
    setFilters({});
    setSortConfig(null);
  };
  
  return {
    // Data
    data: sortedData,
    rawData: data,
    
    // Search
    searchTerm,
    setSearchTerm,
    debouncedSearchTerm,
    
    // Filters
    filters,
    setFilters: handleFilterChange,
    clearFilters,
    
    // Sorting
    sortConfig,
    handleSort,
    
    // Utilities
    filteredCount: filteredData.length,
    totalCount: data.length
  };
}