'use client';

import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/Layout/DashboardLayout';
import EnhancedTable from '@/components/UI/EnhancedTable';
import Button from '@/components/UI/Button';
import { 
  BellIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  ClockIcon,
  EyeIcon,
  EyeSlashIcon
} from '@heroicons/react/24/outline';
import { useDataLoader } from '@/hooks/useDataLoader';
import LoadingSpinner from '@/components/UI/LoadingSpinner';
import ConfirmModal from '@/components/UI/ConfirmModal';
import { useToast } from '@/components/UI/ToastProvider';

interface Notification {
  id: string;
  type: 'LOW_STOCK' | 'EXPIRING' | 'PAYMENT_DUE' | 'CUSTOM';
  title: string;
  message: string;
  isRead: boolean;
  user: {
    firstName: string;
    lastName: string;
  } | null;
  createdAt: string;
  relatedId: string | null;
  relatedType: string | null;
}

export default function NotificationsPage() {
  const { addToast } = useToast();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterRead, setFilterRead] = useState('all');
  const [markingAllAsRead, setMarkingAllAsRead] = useState(false);
  
  // Load notifications data
  const {
    data: notifications,
    loading,
    error,
    refresh,
    setSearchTerm: setDataLoaderSearchTerm
  } = useDataLoader<Notification>({
    endpoint: '/api/notifications',
    pageSize: 10
  });
  
  // Update search term in data loader
  useEffect(() => {
    setDataLoaderSearchTerm(searchTerm);
  }, [searchTerm, setDataLoaderSearchTerm]);
  
  // Handle search
  const handleSearch = (term: string) => {
    setSearchTerm(term);
  };
  
  // Handle mark as read
  const handleMarkAsRead = async (id: string) => {
    try {
      // In a real implementation, you would call an API endpoint
      // await api.put(`/api/notifications/${id}`, { isRead: true });
      
      // For simulation, we'll just wait a bit
      await new Promise(resolve => setTimeout(resolve, 500));
      
      addToast({
        type: 'success',
        title: 'Notificación actualizada',
        message: 'La notificación se ha marcado como leída'
      });
      
      refresh();
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo marcar la notificación como leída'
      });
    }
  };
  
  // Handle mark all as read
  const handleMarkAllAsRead = async () => {
    try {
      setMarkingAllAsRead(true);
      
      // In a real implementation, you would call an API endpoint
      // await api.post('/api/notifications/read-all');
      
      // For simulation, we'll just wait a bit
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      addToast({
        type: 'success',
        title: 'Notificaciones actualizadas',
        message: 'Todas las notificaciones se han marcado como leídas'
      });
      
      refresh();
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudieron marcar todas las notificaciones como leídas'
      });
    } finally {
      setMarkingAllAsRead(false);
    }
  };
  
  // Handle delete notification
  const handleDeleteNotification = (notification: Notification) => {
    setSelectedNotification(notification);
    setIsDeleteModalOpen(true);
  };
  
  // Confirm delete notification
  const confirmDeleteNotification = async () => {
    if (!selectedNotification) return;
    
    try {
      // In a real implementation, you would call an API endpoint
      // await api.delete(`/api/notifications/${selectedNotification.id}`);
      
      // For simulation, we'll just wait a bit
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      addToast({
        type: 'success',
        title: 'Notificación eliminada',
        message: 'La notificación se ha eliminado correctamente'
      });
      
      setIsDeleteModalOpen(false);
      refresh();
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo eliminar la notificación'
      });
    }
  };
  
  // Get notification icon
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'LOW_STOCK':
        return <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />;
      case 'EXPIRING':
        return <ClockIcon className="h-5 w-5 text-orange-500" />;
      case 'PAYMENT_DUE':
        return <InformationCircleIcon className="h-5 w-5 text-red-500" />;
      case 'CUSTOM':
        return <BellIcon className="h-5 w-5 text-blue-500" />;
      default:
        return <BellIcon className="h-5 w-5 text-gray-500" />;
    }
  };
  
  // Get notification badge
  const getNotificationBadge = (type: string) => {
    switch (type) {
      case 'LOW_STOCK':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100">
          Bajo Stock
        </span>;
      case 'EXPIRING':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-100">
          Próximo Vencimiento
        </span>;
      case 'PAYMENT_DUE':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100">
          Pago Pendiente
        </span>;
      case 'CUSTOM':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100">
          Recordatorio
        </span>;
      default:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100">
          General
        </span>;
    }
  };
  
  // Table columns
  const columns = [
    {
      key: 'type',
      label: 'Tipo',
      render: (_: any, row: Notification) => (
        <div className="flex items-center">
          {getNotificationIcon(row.type)}
          <span className="ml-2">{getNotificationBadge(row.type)}</span>
        </div>
      )
    },
    {
      key: 'title',
      label: 'Título',
      render: (value: string, row: Notification) => (
        <div>
          <div className={`font-medium ${!row.isRead ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>
            {value}
          </div>
          <div className={`text-sm ${!row.isRead ? 'text-gray-700 dark:text-gray-300' : 'text-gray-400 dark:text-gray-500'}`}>
            {row.message}
          </div>
        </div>
      )
    },
    {
      key: 'createdAt',
      label: 'Fecha',
      sortable: true,
      render: (value: string) => (
        <div className="text-sm text-gray-500 dark:text-gray-400">
          {new Date(value).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </div>
      )
    },
    {
      key: 'user',
      label: 'Usuario',
      render: (value: any) => (
        <div className="text-sm text-gray-900 dark:text-white">
          {value ? `${value.firstName} ${value.lastName}` : 'Sistema'}
        </div>
      )
    },
    {
      key: 'isRead',
      label: 'Estado',
      render: (value: boolean) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          value 
            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100' 
            : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100'
        }`}>
          {value ? 'Leída' : 'No leída'}
        </span>
      )
    },
    {
      key: 'actions',
      label: 'Acciones',
      render: (_: any, row: Notification) => (
        <div className="flex space-x-2">
          {!row.isRead && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => handleMarkAsRead(row.id)}
            >
              <EyeIcon className="h-4 w-4 mr-1" />
              Marcar como leída
            </Button>
          )}
          <Button
            size="sm"
            variant="danger"
            onClick={() => handleDeleteNotification(row)}
          >
            Eliminar
          </Button>
        </div>
      )
    }
  ];
  
  if (error) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-red-500 text-xl font-medium mb-2">Error</div>
            <div className="text-gray-600 dark:text-gray-400">{error}</div>
            <Button onClick={refresh} className="mt-4">Reintentar</Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }
  
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Notificaciones</h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Gestiona tus alertas y notificaciones del sistema
            </p>
          </div>
          <Button 
            onClick={handleMarkAllAsRead} 
            disabled={markingAllAsRead}
          >
            {markingAllAsRead ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Marcando...
              </>
            ) : (
              'Marcar todas como leídas'
            )}
          </Button>
        </div>
        
        {/* Search and Filters */}
        <div className="bg-white shadow rounded-lg p-6 dark:bg-background dark:border dark:border-border">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Buscar
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <BellIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-background dark:border-border dark:text-foreground"
                  placeholder="Buscar notificaciones..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Tipo
              </label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-background dark:border-border dark:text-foreground"
              >
                <option value="all">Todos los tipos</option>
                <option value="LOW_STOCK">Bajo Stock</option>
                <option value="EXPIRING">Próximo Vencimiento</option>
                <option value="PAYMENT_DUE">Pago Pendiente</option>
                <option value="CUSTOM">Recordatorio</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Estado
              </label>
              <select
                value={filterRead}
                onChange={(e) => setFilterRead(e.target.value)}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-background dark:border-border dark:text-foreground"
              >
                <option value="all">Todos</option>
                <option value="true">Leídas</option>
                <option value="false">No leídas</option>
              </select>
            </div>
            <div className="flex items-end">
              <Button variant="secondary" className="w-full">
                Aplicar filtros
              </Button>
            </div>
          </div>
        </div>
        
        {/* Notifications Table */}
        <EnhancedTable
          columns={columns}
          data={notifications}
          loading={loading}
          emptyMessage="No se encontraron notificaciones"
        />
        
        {/* Delete Confirmation Modal */}
        <ConfirmModal
          open={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={confirmDeleteNotification}
          title="Eliminar Notificación"
          message="¿Estás seguro de que deseas eliminar esta notificación? Esta acción no se puede deshacer."
          confirmText="Eliminar"
          cancelText="Cancelar"
          type="error"
        />
      </div>
    </DashboardLayout>
  );
}