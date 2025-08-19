'use client';

import React, { useState } from 'react';
import { 
  MagnifyingGlassIcon,
  FunnelIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import Button from './Button';

interface SearchField {
  name: string;
  label: string;
  type: 'text' | 'select' | 'date' | 'number';
  options?: { value: string; label: string }[];
  placeholder?: string;
}

interface AdvancedSearchProps {
  fields: SearchField[];
  onSearch: (filters: Record<string, any>) => void;
  onReset: () => void;
  initialFilters?: Record<string, any>;
  loading?: boolean;
}

export default function AdvancedSearch({
  fields,
  onSearch,
  onReset,
  initialFilters = {},
  loading = false
}: AdvancedSearchProps) {
  const [filters, setFilters] = useState<Record<string, any>>(initialFilters);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(filters);
  };

  const handleReset = () => {
    setFilters({});
    onReset();
  };

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  // Show only the first field when collapsed
  const visibleFields = isExpanded ? fields : fields.slice(0, 1);

  return (
    <div className="bg-white shadow rounded-lg p-6 dark:bg-background dark:border dark:border-border">
      <form onSubmit={handleSearch} className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            Filtros de Búsqueda
          </h3>
          <div className="flex space-x-2">
            {fields.length > 1 && (
              <button
                type="button"
                onClick={toggleExpanded}
                className="inline-flex items-center px-3 py-1 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:border-gray-600 dark:text-gray-300 dark:bg-background dark:hover:bg-gray-800"
              >
                <FunnelIcon className="h-4 w-4 mr-1" />
                {isExpanded ? 'Menos' : 'Más'}
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center px-3 py-1 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:border-gray-600 dark:text-gray-300 dark:bg-background dark:hover:bg-gray-800"
            >
              <XMarkIcon className="h-4 w-4 mr-1" />
              Limpiar
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleFields.map((field) => (
            <div key={field.name}>
              <label htmlFor={field.name} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {field.label}
              </label>
              {field.type === 'select' ? (
                <select
                  id={field.name}
                  name={field.name}
                  value={filters[field.name] || ''}
                  onChange={handleInputChange}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:border-border dark:bg-background dark:text-foreground"
                >
                  <option value="">{field.placeholder || 'Seleccione una opción'}</option>
                  {field.options?.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={field.type}
                  id={field.name}
                  name={field.name}
                  value={filters[field.name] || ''}
                  onChange={handleInputChange}
                  placeholder={field.placeholder}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:border-border dark:bg-background dark:text-foreground"
                />
              )}
            </div>
          ))}
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <Button
            type="submit"
            disabled={loading}
            className="flex items-center"
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Buscando...
              </>
            ) : (
              <>
                <MagnifyingGlassIcon className="h-4 w-4 mr-2" />
                Buscar
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}