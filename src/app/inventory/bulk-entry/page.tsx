'use client';

import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/Layout/DashboardLayout';
import Button from '@/components/UI/Button';
import { 
  ArchiveBoxIcon,
  PlusIcon,
  ArrowPathIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import { useDataLoader } from '@/hooks/useDataLoader';
import LoadingSpinner from '@/components/UI/LoadingSpinner';
import ConfirmModal from '@/components/UI/ConfirmModal';
import { useToast } from '@/components/UI/ToastProvider';

interface PurchaseOrder {
  id: string;
  orderNumber: number;
  supplier: {
    name: string;
  };
  status: 'PRE_ORDER' | 'ISSUED' | 'RECEIVED' | 'PAID';
  creationDate: string;
  estimatedArrival: string;
  items: {
    id: string;
    product: {
      id: string;
      name: string;
      code: string;
    };
    quantity: number;
    unitCost: number;
    subtotal: number;
  }[];
  subtotal: number;
  taxAmount: number;
  total: number;
}

interface InventoryItem {
  productId: string;
  productCode: string;
  productName: string;
  quantity: number;
  unitCost: number;
  warehouseId: string;
  batchNumber?: number;
  expiryDate?: string;
  description?: string;
}

export default function BulkInventoryEntryPage() {
  const { addToast } = useToast();
  const [isProcessModalOpen, setIsProcessModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(null);
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([
    { id: '1', name: 'Almacén Principal' },
    { id: '2', name: 'Almacén Secundario' }
  ]);
  const [selectedWarehouse, setSelectedWarehouse] = useState('1');
  
  // Load purchase orders data
  const {
    data: orders,
    loading,
    error,
    refresh
  } = useDataLoader<PurchaseOrder>({
    endpoint: '/api/purchase-orders',
    pageSize: 10
  });
  
  // Handle select order
  const handleSelectOrder = (order: PurchaseOrder) => {
    setSelectedOrder(order);
    
    // Initialize inventory items from order items
    const items = order.items.map(item => ({
      productId: item.product.id,
      productCode: item.product.code,
      productName: item.product.name,
      quantity: item.quantity,
      unitCost: item.unitCost,
      warehouseId: selectedWarehouse,
      batchNumber: undefined,
      expiryDate: undefined,
      description: ''
    }));
    
    setInventoryItems(items);
  };
  
  // Handle warehouse change for an item
  const handleWarehouseChange = (index: number, warehouseId: string) => {
    const newItems = [...inventoryItems];
    newItems[index].warehouseId = warehouseId;
    setInventoryItems(newItems);
  };
  
  // Handle batch number change for an item
  const handleBatchNumberChange = (index: number, batchNumber: number) => {
    const newItems = [...inventoryItems];
    newItems[index].batchNumber = batchNumber;
    setInventoryItems(newItems);
  };
  
  // Handle expiry date change for an item
  const handleExpiryDateChange = (index: number, expiryDate: string) => {
    const newItems = [...inventoryItems];
    newItems[index].expiryDate = expiryDate;
    setInventoryItems(newItems);
  };
  
  // Handle description change for an item
  const handleDescriptionChange = (index: number, description: string) => {
    const newItems = [...inventoryItems];
    newItems[index].description = description;
    setInventoryItems(newItems);
  };
  
  // Handle process inventory
  const handleProcessInventory = () => {
    setIsProcessModalOpen(true);
  };
  
  // Confirm process inventory
  const confirmProcessInventory = async () => {
    try {
      // In a real implementation, you would call an API endpoint
      // await api.post('/api/inventory/bulk-entry', {
      //   purchaseOrderId: selectedOrder?.id,
      //   items: inventoryItems
      // });
      
      // For simulation, we'll just wait a bit
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      addToast({
        type: 'success',
        title: 'Inventario procesado',
        message: 'El inventario se ha procesado correctamente'
      });
      
      setIsProcessModalOpen(false);
      setSelectedOrder(null);
      setInventoryItems([]);
      refresh();
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo procesar el inventario'
      });
    }
  };
  
  // Get order status badge
  const getOrderStatusBadge = (status: string) => {
    switch (status) {
      case 'PRE_ORDER':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100">
          Pre-orden
        </span>;
      case 'ISSUED':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100">
          Emitida
        </span>;
      case 'RECEIVED':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
          Recibida
        </span>;
      case 'PAID':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100">
          Pagada
        </span>;
      default:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100">
          {status}
        </span>;
    }
  };
  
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
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Ingreso Masivo de Inventario</h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Procesa múltiples productos de una orden de compra
            </p>
          </div>
          {selectedOrder && (
            <Button onClick={handleProcessInventory}>
              <CheckCircleIcon className="h-5 w-5 mr-2" />
              Procesar Inventario
            </Button>
          )}
        </div>
        
        {/* Order Selection */}
        {!selectedOrder && (
          <div className="bg-white shadow rounded-lg p-6 dark:bg-background dark:border dark:border-border">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Seleccionar Orden de Compra</h2>
            {loading ? (
              <div className="flex items-center justify-center h-32">
                <LoadingSpinner />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Orden #
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Proveedor
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Fecha Creación
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Fecha Estimada
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Estado
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Total
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200 dark:bg-background dark:divide-gray-700">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                          #{order.orderNumber}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {order.supplier.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {new Date(order.creationDate).toLocaleDateString('es-ES')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {new Date(order.estimatedArrival).toLocaleDateString('es-ES')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {getOrderStatusBadge(order.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                          ${order.total.toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <Button
                            size="sm"
                            onClick={() => handleSelectOrder(order)}
                          >
                            <PlusIcon className="h-4 w-4 mr-1" />
                            Seleccionar
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
        
        {/* Inventory Entry Form */}
        {selectedOrder && (
          <div className="bg-white shadow rounded-lg p-6 dark:bg-background dark:border dark:border-border">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-medium text-gray-900 dark:text-white">
                Ingreso de Inventario - Orden #{selectedOrder.orderNumber}
              </h2>
              <Button
                variant="secondary"
                onClick={() => setSelectedOrder(null)}
              >
                <ArrowPathIcon className="h-5 w-5 mr-2" />
                Cambiar Orden
              </Button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Producto
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Cantidad
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Costo Unitario
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Subtotal
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Almacén
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Lote
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Vencimiento
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Descripción
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200 dark:bg-background dark:divide-gray-700">
                  {inventoryItems.map((item, index) => (
                    <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                        <div>{item.productName}</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">{item.productCode}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {item.quantity}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        ${item.unitCost.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                        ${(item.quantity * item.unitCost).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <select
                          value={item.warehouseId}
                          onChange={(e) => handleWarehouseChange(index, e.target.value)}
                          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-background dark:border-border dark:text-foreground"
                        >
                          {warehouses.map(warehouse => (
                            <option key={warehouse.id} value={warehouse.id}>
                              {warehouse.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <input
                          type="number"
                          value={item.batchNumber || ''}
                          onChange={(e) => handleBatchNumberChange(index, parseInt(e.target.value) || 0)}
                          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-background dark:border-border dark:text-foreground"
                          placeholder="Número de lote"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <input
                          type="date"
                          value={item.expiryDate || ''}
                          onChange={(e) => handleExpiryDateChange(index, e.target.value)}
                          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-background dark:border-border dark:text-foreground"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <input
                          type="text"
                          value={item.description || ''}
                          onChange={(e) => handleDescriptionChange(index, e.target.value)}
                          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-background dark:border-border dark:text-foreground"
                          placeholder="Descripción"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        
        {/* Process Confirmation Modal */}
        <ConfirmModal
          open={isProcessModalOpen}
          onClose={() => setIsProcessModalOpen(false)}
          onConfirm={confirmProcessInventory}
          title="Procesar Inventario"
          message="¿Estás seguro de que deseas procesar este inventario? Esta acción registrará todos los productos en el sistema."
          confirmText="Procesar"
          cancelText="Cancelar"
          type="success"
        />
      </div>
    </DashboardLayout>
  );
}