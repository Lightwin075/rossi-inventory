'use client';

import DashboardLayout from '@/components/Layout/DashboardLayout';
import EnhancedDashboard from '@/components/Dashboard/EnhancedDashboard';
import RecentActivity from '@/components/Dashboard/RecentActivity';
import LowStockAlerts from '@/components/Dashboard/LowStockAlerts';
import QuickActions from '@/components/Dashboard/QuickActions';

export default function Dashboard() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Enhanced Dashboard */}
        <EnhancedDashboard />
        
        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <QuickActions />
          </div>
          
          {/* Recent Activity */}
          <div className="lg:col-span-2">
            <RecentActivity />
          </div>
        </div>
        
        {/* Low Stock Alerts */}
        <LowStockAlerts />
      </div>
    </DashboardLayout>
  );
}
