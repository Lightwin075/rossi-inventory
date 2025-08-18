'use client';

import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/Layout/DashboardLayout';
import EnhancedTable from '@/components/UI/EnhancedTable';
import Button from '@/components/UI/Button';
import { 
  BuildingStorefrontIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  PlayIcon,
  StopIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import { useDataLoader } from '@/hooks/useDataLoader';
import { useForm } from '@/hooks/useForm';
import Modal from '@/components/UI/Modal';
import Form from '@/components/UI/Form';
import LoadingSpinner from '@/components/UI/LoadingSpinner';
import ConfirmModal from '@/components/UI/ConfirmModal';
import { useToast } from '@/components/UI/ToastProvider';

interface ProductionOrder {
  id: string;
  orderNumber: number;
  product: {
    name: string;
  };
  targetQuantity: number;
  producedQuantity: number;
  status: 'PRE_PRODUCTION' | 'IN_PROGRESS' | 'FINISHED';
  plannedFinishDate: string;
  actualFinishDate: string | null;
  employee: {
    firstName: string;
    lastName: string;
  };
  user: {
    firstName: string;
    lastName: string;
  };
  notes: string;
  finalNotes: string;
  createdAt: string;
}

export default function ProductionPage() {
  const { addToast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<ProductionOrder | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  
  // Load production orders data
  const {
    data: orders,
    loading,
    error,
    refresh,
    setSearchTerm: setDataLoaderSearchTerm
  } = useDataLoader<ProductionOrder>({
    endpoint: '/api/production-orders',
    pageSize: 10
  });
  
  // Form for creating/editing production orders
  const orderForm = useForm({
    initialValues: {
      productId: '',
      targetQuantity: '',
      plannedFinishDate: '',
      employeeId: '',
      notes: ''
    }
  });
  
  // Update search term in data loader
  useEffect(() => {
    setDataLoaderSearchTerm(searchTerm);
  }, [searchTerm, setDataLoaderSearchTerm]);
  
  // Handle search
  const handleSearch = (term: string) => {
    setSearchTerm(term);
  };
  
  // Handle create order
  const handleCreateOrder = () => {
    setSelectedOrder(null);
    orderForm.resetForm();
    setIsFormOpen(true);
  };
  
  // Handle edit order
  const handleEditOrder = (order: ProductionOrder) => {
    setSelectedOrder(order);
    orderForm.setFieldValue('productId', order.product.name);
    orderForm.setFieldValue('targetQuantity', order.targetQuantity.toString());
    orderForm.setFieldValue('plannedFinishDate', order.plannedFinishDate);
    orderForm.setFieldValue('employeeId', `${order.employee.firstName} ${order.employee.lastName}`);
    orderForm.setFieldValue('notes', order.notes);
    setIsFormOpen(true);
  };
  
  // Handle delete order
  const handleDeleteOrder = (order: ProductionOrder) => {
    setSelectedOrder(order);
    setIsDeleteModalOpen(true);
  };
  
  // Handle start production
  const handleStartProduction = async (id: string) => {
    try {
      // In a real implementation, you would call an API endpoint
      // await api.put(`/api/production-orders/${id}/start`);
      
      // For simulation, we'll just wait a bit
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      addToast({
        type: 'success',
        title: 'Producción iniciada',
        message: 'La orden de producción se ha iniciado correctamente'
      });
      
      refresh();
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo iniciar la producción'
      });
    }
  };
  
  // Handle finish production
  const handleFinishProduction = async (id: string) => {
    try {
      // In a real implementation, you would call an API endpoint
      // await api.put(`/api/production-orders/${id}/finish`);
      
      // For simulation, we'll just wait a bit
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      addToast({
        type: 'success',
        title: 'Producción finalizada',
        message: 'La orden de producción se ha finalizado correctamente'
      });
      
      refresh();
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo finalizar la producción'
      });
    }
  };
  
  // Confirm delete order
  const confirmDeleteOrder = async () => {
    if (!selectedOrder) return;
    
    try {
      // In a real implementation, you would call an API endpoint
      // await api.delete(`/api/production-orders/${selectedOrder.id}`);
      
      // For simulation, we'll just wait a bit
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      addToast({
        type: 'success',
        title: 'Orden eliminada',
        message: 'La orden de producción se ha eliminado correctamente'
      });
      
      setIsDeleteModalOpen(false);
      refresh();
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo eliminar la orden de producción'
      });
    }
  };
  
  // Handle form submit
  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedOrder) {
        // Update existing order
        // await api.put(`/api/production-orders/${selectedOrder.id}`, data);
        addToast({
          type: 'success',
          title: 'Orden actualizada',
          message: 'La orden de producción se ha actualizado correctamente'
        });
      } else {
        // Create new order
        // await api.post('/api/production-orders', data);
        addToast({
          type: 'success',
          title: 'Orden creada',
          message: 'La orden de producción se ha creado correctamente'
        });
      }
      
      setIsFormOpen(false);
      refresh();
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo guardar la orden de producción'
      });
    }
  };
  
  // Get status badge
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PRE_PRODUCTION':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100">
          Pre-producción
        </span>;
      case 'IN_PROGRESS':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100">
          En producción
        </span>;
      case 'FINISHED':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
          Finalizado
        </span>;
      default:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100">
          Desconocido
        </span>;
    }
  };
  
  // Table columns
  const columns = [
    {
      key: 'orderNumber',
      label: 'Orden #',
      sortable: true,
      render: (value: number) => (
        <div className="text-sm font-medium text-gray-900 dark:text-white">
          #{value}
        </div>
      )
    },
    {
      key: 'product',
      label: 'Producto',
      render: (value: any) => (
        <div className="text-sm font-medium text-gray-900 dark:text-white">
          {value.name}
        </div>
      )
    },
    {
      key: 'targetQuantity',
      label: 'Cantidad',
      sortable: true,
      render: (value: number, row: ProductionOrder) => (
        <div className="text-sm text-gray-900 dark:text-white">
          {value} / {row.producedQuantity || 0}
        </div>
      )
    },
    {
      key: 'status',
      label: 'Estado',
      sortable: true,
      render: (value: string) => getStatusBadge(value)
    },
    {
      key: 'plannedFinishDate',
      label: 'Fecha Planificada',
      sortable: true,
      render: (value: string) => (
        <div className="text-sm text-gray-900 dark:text-white">
          {new Date(value).toLocaleDateString('es-ES')}
        </div>
      )
    },
    {
      key: 'employee',
      label: 'Responsable',
      render: (value: any) => (
        <div className="text-sm text-gray-900 dark:text-white">
          {value.firstName} {value.lastName}
        </div>
      )
    },
    {
      key: 'actions',
      label: 'Acciones',
      render: (_: any, row: ProductionOrder) => (
        <div className="flex space-x-2">
          {row.status === 'PRE_PRODUCTION' && (
            <Button
              size="sm"
              variant="primary"
              onClick={() => handleStartProduction(row.id)}
            >
              <PlayIcon className="h-4 w-4 mr-1" />
              Iniciar
            </Button>
          )}
          {row.status === 'IN_PROGRESS' && (
            <Button
              size="sm"
              variant="success"
              onClick={() => handleFinishProduction(row.id)}
            >
              <CheckCircleIcon className="h-4 w-4 mr-1" />
              Finalizar
            </Button>
          )}
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleEditOrder(row)}
          >
            Editar
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => handleDeleteOrder(row)}
          >
            Eliminar
          </Button>
        </div>
      )
    }
  ];
  
  // Form fields
  const formFields = [
    {
      name: 'productId',
      label: 'Producto',
      type: 'select',
      placeholder: 'Seleccione un producto',
      options: [
        { value: '1', label: 'Producto A' },
        { value: '2', label: 'Producto B' },
        { value: '3', label: 'Producto C' }
      ],
      required: true
    },
    {
      name: 'targetQuantity',
      label: 'Cantidad a Producir',
      type: 'number',
      placeholder: 'Ingrese la cantidad',
      required: true
    },
    {
      name: 'plannedFinishDate',
      label: 'Fecha de Finalización Planificada',
      type: 'date',
      required: true
    },
    {
      name: 'employeeId',
      label: 'Responsable',
      type: 'select',
      placeholder: 'Seleccione un empleado',
      options: [
        { value: '1', label: 'Empleado A' },
        { value: '2', label: 'Empleado B' },
        { value: '3', label: 'Empleado C' }
      ],
      required: true
    },
    {
      name: 'notes',
      label: 'Notas',
      type: 'textarea',
      placeholder: 'Notas adicionales'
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
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Producción</h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Gestiona las órdenes de producción
            </p>
          </div>
          <Button onClick={handleCreateOrder}>
            <PlusIcon className="h-5 w-5 mr-2" />
            Nueva Orden
          </Button>
        </div>
        
        {/* Search and Filters */}
        <div className="bg-white shadow rounded-lg p-6 dark:bg-background dark:border dark:border-border">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Buscar
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-background dark:border-border dark:text-foreground"
                  placeholder="Buscar órdenes..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Estado
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-background dark:border-border dark:text-foreground"
              >
                <option value="all">Todos los estados</option>
                <option value="PRE_PRODUCTION">Pre-producción</option>
                <option value="IN_PROGRESS">En producción</option>
                <option value="FINISHED">Finalizado</option>
              </select>
            </div>
            <div className="flex items-end">
              <Button variant="secondary">
                <FunnelIcon className="h-5 w-5 mr-2" />
                Aplicar filtros
              </Button>
            </div>
          </div>
        </div>
        
        {/* Production Orders Table */}
        <EnhancedTable
          columns={columns}
          data={orders}
          loading={loading}
          emptyMessage="No se encontraron órdenes de producción"
        />
        
        {/* Production Order Form Modal */}
        <Modal
          open={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          title={selectedOrder ? 'Editar Orden de Producción' : 'Nueva Orden de Producción'}
          size="lg"
        >
          <Form
            fields={formFields}
            onSubmit={handleFormSubmit}
            onCancel={() => setIsFormOpen(false)}
            loading={orderForm.isSubmitting}
            initialData={selectedOrder ? {
              productId: selectedOrder.product.name,
              targetQuantity: selectedOrder.targetQuantity.toString(),
              plannedFinishDate: selectedOrder.plannedFinishDate,
              employeeId: `${selectedOrder.employee.firstName} ${selectedOrder.employee.lastName}`,
              notes: selectedOrder.notes
            } : {}}
          />
        </Modal>
        
        {/* Delete Confirmation Modal */}
        <ConfirmModal
          open={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={confirmDeleteOrder}
          title="Eliminar Orden de Producción"
          message="¿Estás seguro de que deseas eliminar esta orden de producción? Esta acción no se puede deshacer."
          confirmText="Eliminar"
          cancelText="Cancelar"
          type="error"
        />
      </div>
    </DashboardLayout>
  );
}