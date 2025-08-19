'use client';

import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/Layout/DashboardLayout';
import EnhancedTable from '@/components/UI/EnhancedTable';
import Button from '@/components/UI/Button';
import { 
  CurrencyDollarIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon
} from '@heroicons/react/24/outline';
import { useDataLoader } from '@/hooks/useDataLoader';
import { useForm } from '@/hooks/useForm';
import Modal from '@/components/UI/Modal';
import Form from '@/components/UI/Form';
import LoadingSpinner from '@/components/UI/LoadingSpinner';
import ConfirmModal from '@/components/UI/ConfirmModal';
import { useToast } from '@/components/UI/ToastProvider';

interface Payment {
  id: string;
  purchaseOrderId: string;
  purchaseOrder: {
    orderNumber: number;
    supplier: {
      name: string;
    };
  };
  amount: number;
  paymentDate: string;
  description: string;
  reference: string;
  paymentType: {
    name: string;
  };
  receipt: string;
  user: {
    firstName: string;
    lastName: string;
  };
  createdAt: string;
}

export default function PaymentsPage() {
  const { addToast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Load payments data
  const {
    data: payments,
    loading,
    error,
    refresh,
    setSearchTerm: setDataLoaderSearchTerm
  } = useDataLoader<Payment>({
    endpoint: '/api/payments',
    pageSize: 10
  });
  
  // Form for creating/editing payments
  const paymentForm = useForm({
    initialValues: {
      purchaseOrderId: '',
      amount: '',
      paymentDate: '',
      description: '',
      reference: '',
      paymentTypeId: '',
      receipt: ''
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
  
  // Handle create payment
  const handleCreatePayment = () => {
    setSelectedPayment(null);
    paymentForm.resetForm();
    setIsFormOpen(true);
  };
  
  // Handle edit payment
  const handleEditPayment = (payment: Payment) => {
    setSelectedPayment(payment);
    paymentForm.setFieldValue('purchaseOrderId', payment.purchaseOrderId);
    paymentForm.setFieldValue('amount', payment.amount.toString());
    paymentForm.setFieldValue('paymentDate', payment.paymentDate);
    paymentForm.setFieldValue('description', payment.description);
    paymentForm.setFieldValue('reference', payment.reference);
    paymentForm.setFieldValue('paymentTypeId', payment.paymentType?.name || '');
    paymentForm.setFieldValue('receipt', payment.receipt || '');
    setIsFormOpen(true);
  };
  
  // Handle delete payment
  const handleDeletePayment = (payment: Payment) => {
    setSelectedPayment(payment);
    setIsDeleteModalOpen(true);
  };
  
  // Confirm delete payment
  const confirmDeletePayment = async () => {
    if (!selectedPayment) return;
    
    try {
      // In a real implementation, you would call an API endpoint
      // await api.delete(`/api/payments/${selectedPayment.id}`);
      
      // For simulation, we'll just wait a bit
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      addToast({
        type: 'success',
        title: 'Pago eliminado',
        message: 'El pago se ha eliminado correctamente'
      });
      
      setIsDeleteModalOpen(false);
      refresh();
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo eliminar el pago'
      });
    }
  };
  
  // Handle form submit
  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedPayment) {
        // Update existing payment
        // await api.put(`/api/payments/${selectedPayment.id}`, data);
        addToast({
          type: 'success',
          title: 'Pago actualizado',
          message: 'El pago se ha actualizado correctamente'
        });
      } else {
        // Create new payment
        // await api.post('/api/payments', data);
        addToast({
          type: 'success',
          title: 'Pago creado',
          message: 'El pago se ha creado correctamente'
        });
      }
      
      setIsFormOpen(false);
      refresh();
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo guardar el pago'
      });
    }
  };
  
  // Table columns
  const columns = [
    {
      key: 'purchaseOrder',
      label: 'Orden de Compra',
      render: (_: any, row: Payment) => (
        <div>
          <div className="text-sm font-medium text-gray-900 dark:text-white">
            #{row.purchaseOrder.orderNumber}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {row.purchaseOrder.supplier.name}
          </div>
        </div>
      )
    },
    {
      key: 'amount',
      label: 'Monto',
      sortable: true,
      render: (value: number) => (
        <div className="text-sm font-medium text-gray-900 dark:text-white">
          ${value.toFixed(2)}
        </div>
      )
    },
    {
      key: 'paymentDate',
      label: 'Fecha de Pago',
      sortable: true,
      render: (value: string) => (
        <div className="text-sm text-gray-900 dark:text-white">
          {new Date(value).toLocaleDateString('es-ES')}
        </div>
      )
    },
    {
      key: 'paymentType',
      label: 'Tipo de Pago',
      render: (value: any) => (
        <div className="text-sm text-gray-900 dark:text-white">
          {value?.name || 'N/A'}
        </div>
      )
    },
    {
      key: 'reference',
      label: 'Referencia',
      render: (value: string) => (
        <div className="text-sm text-gray-900 dark:text-white">
          {value || 'N/A'}
        </div>
      )
    },
    {
      key: 'user',
      label: 'Registrado por',
      render: (_: any, row: Payment) => (
        <div className="text-sm text-gray-900 dark:text-white">
          {row.user.firstName} {row.user.lastName}
        </div>
      )
    },
    {
      key: 'actions',
      label: 'Acciones',
      render: (_: any, row: Payment) => (
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleEditPayment(row)}
          >
            Editar
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => handleDeletePayment(row)}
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
      name: 'purchaseOrderId',
      label: 'Orden de Compra',
      type: 'select',
      placeholder: 'Seleccione una orden de compra',
      options: [
        { value: '1', label: 'Orden #1001 - Proveedor A' },
        { value: '2', label: 'Orden #1002 - Proveedor B' },
        { value: '3', label: 'Orden #1003 - Proveedor C' }
      ],
      required: true
    },
    {
      name: 'amount',
      label: 'Monto',
      type: 'number',
      placeholder: 'Ingrese el monto',
      required: true
    },
    {
      name: 'paymentDate',
      label: 'Fecha de Pago',
      type: 'date',
      required: true
    },
    {
      name: 'paymentTypeId',
      label: 'Tipo de Pago',
      type: 'select',
      placeholder: 'Seleccione un tipo de pago',
      options: [
        { value: '1', label: 'Transferencia' },
        { value: '2', label: 'Cheque' },
        { value: '3', label: 'Efectivo' }
      ],
      required: true
    },
    {
      name: 'reference',
      label: 'Referencia',
      type: 'text',
      placeholder: 'Número de referencia'
    },
    {
      name: 'description',
      label: 'Descripción',
      type: 'textarea',
      placeholder: 'Descripción del pago'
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
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Pagos</h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Gestiona los pagos de las órdenes de compra
            </p>
          </div>
          <Button onClick={handleCreatePayment}>
            <PlusIcon className="h-5 w-5 mr-2" />
            Registrar Pago
          </Button>
        </div>
        
        {/* Search and Filters */}
        <div className="bg-white shadow rounded-lg p-6 dark:bg-background dark:border dark:border-border">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="flex-1">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-background dark:border-border dark:text-foreground"
                  placeholder="Buscar pagos..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="flex space-x-3">
              <Button variant="secondary">
                <FunnelIcon className="h-5 w-5 mr-2" />
                Filtros
              </Button>
            </div>
          </div>
        </div>
        
        {/* Payments Table */}
        <EnhancedTable
          columns={columns}
          data={payments}
          loading={loading}
          emptyMessage="No se encontraron pagos"
        />
        
        {/* Payment Form Modal */}
        <Modal
          open={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          title={selectedPayment ? 'Editar Pago' : 'Registrar Pago'}
          size="lg"
        >
          <Form
            fields={formFields}
            onSubmit={handleFormSubmit}
            onCancel={() => setIsFormOpen(false)}
            loading={paymentForm.isSubmitting}
            initialData={selectedPayment ? {
              purchaseOrderId: selectedPayment.purchaseOrderId,
              amount: selectedPayment.amount.toString(),
              paymentDate: selectedPayment.paymentDate,
              description: selectedPayment.description,
              reference: selectedPayment.reference,
              paymentTypeId: selectedPayment.paymentType?.name || ''
            } : {}}
          />
        </Modal>
        
        {/* Delete Confirmation Modal */}
        <ConfirmModal
          open={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={confirmDeletePayment}
          title="Eliminar Pago"
          message="¿Estás seguro de que deseas eliminar este pago? Esta acción no se puede deshacer."
          confirmText="Eliminar"
          cancelText="Cancelar"
          type="error"
        />
      </div>
    </DashboardLayout>
  );
}