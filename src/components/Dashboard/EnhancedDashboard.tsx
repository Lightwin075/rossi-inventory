'use client';

import React, { useState, useEffect } from 'react';
import { 
  BuildingOfficeIcon,
  CubeIcon,
  ShoppingCartIcon,
  ArchiveBoxIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
  CurrencyDollarIcon
} from '@heroicons/react/24/outline';
import StatCard from '@/components/UI/StatCard';
import Chart from '@/components/UI/Chart';
import { motion } from 'framer-motion';
import { useDataLoader } from '@/hooks/useDataLoader';
import LoadingSpinner from '@/components/UI/LoadingSpinner';

interface DashboardStats {
  totalSuppliers: number;
  totalProducts: number;
  totalPurchaseOrders: number;
  totalWarehouses: number;
  pendingOrders: number;
  lowStockProducts: number;
  totalInventoryValue: number;
  monthlyRevenue: number;
}

export default function EnhancedDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Load dashboard stats
  useEffect(() => {
    const fetchStats = async () => {
      try {
        // In a real implementation, you would call an API endpoint
        // For now, we'll use dummy data
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setStats({
          totalSuppliers: 25,
          totalProducts: 150,
          totalPurchaseOrders: 87,
          totalWarehouses: 5,
          pendingOrders: 12,
          lowStockProducts: 8,
          totalInventoryValue: 125000,
          monthlyRevenue: 45000
        });
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchStats();
  }, []);
  
  // Sample chart data
  const inventoryChartData = {
    labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Valor de Inventario',
        data: [120000, 125000, 130000, 128000, 135000, 125000],
        backgroundColor: 'rgba(79, 70, 229, 0.5)',
        borderColor: 'rgba(79, 70, 229, 1)',
        borderWidth: 2,
      },
    ],
  };
  
  const ordersChartData = {
    labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Órdenes de Compra',
        data: [15, 18, 22, 19, 25, 20],
        backgroundColor: 'rgba(16, 185, 129, 0.5)',
        borderColor: 'rgba(16, 185, 129, 1)',
        borderWidth: 2,
      },
    ],
  };
  
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" message="Cargando dashboard..." />
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <motion.h1 
          className="text-2xl font-semibold text-gray-900 dark:text-white"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          Dashboard
        </motion.h1>
        <motion.p 
          className="mt-1 text-sm text-gray-600 dark:text-gray-400"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          Bienvenido al Sistema de Inventario Rossi
        </motion.p>
      </div>
      
      {/* Stats Cards */}
      {stats && (
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <StatCard
            title="Proveedores"
            value={stats.totalSuppliers}
            icon={<BuildingOfficeIcon className="h-6 w-6" />}
            change="+2.1%"
            changeType="increase"
          />
          <StatCard
            title="Productos"
            value={stats.totalProducts}
            icon={<CubeIcon className="h-6 w-6" />}
            change="+5.4%"
            changeType="increase"
          />
          <StatCard
            title="Órdenes de Compra"
            value={stats.totalPurchaseOrders}
            icon={<ShoppingCartIcon className="h-6 w-6" />}
            change={`${stats.pendingOrders} pendientes`}
            changeType="neutral"
          />
          <StatCard
            title="Almacenes"
            value={stats.totalWarehouses}
            icon={<ArchiveBoxIcon className="h-6 w-6" />}
            change={`${stats.lowStockProducts} bajo stock`}
            changeType="decrease"
          />
        </motion.div>
      )}
      
      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          <Chart
            type="line"
            data={inventoryChartData}
            title="Valor de Inventario por Mes"
            height={300}
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <Chart
            type="bar"
            data={ordersChartData}
            title="Órdenes de Compra por Mes"
            height={300}
          />
        </motion.div>
      </div>
      
      {/* Additional Stats */}
      {stats && (
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.5 }}
        >
          <StatCard
            title="Valor Total de Inventario"
            value={`$${stats.totalInventoryValue.toLocaleString()}`}
            icon={<CurrencyDollarIcon className="h-6 w-6" />}
            change="+3.2%"
            changeType="increase"
          />
          <StatCard
            title="Ingresos Mensuales"
            value={`$${stats.monthlyRevenue.toLocaleString()}`}
            icon={<ChartBarIcon className="h-6 w-6" />}
            change="+8.1%"
            changeType="increase"
          />
        </motion.div>
      )}
    </div>
  );
}