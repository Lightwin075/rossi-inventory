'use client';

import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  ChartData,
  ChartOptions
} from 'chart.js';
import {
  Bar,
  Line,
  Pie,
  Doughnut
} from 'react-chartjs-2';
import { motion } from 'framer-motion';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface ChartProps {
  type: 'bar' | 'line' | 'pie' | 'doughnut';
  data: ChartData<any>;
  options?: ChartOptions<any>;
  title?: string;
  height?: number;
  loading?: boolean;
}

export default function Chart({
  type,
  data,
  options,
  title,
  height = 300,
  loading = false
}: ChartProps) {
  if (loading) {
    return (
      <motion.div 
        className="bg-white p-6 rounded-lg shadow dark:bg-background dark:border dark:border-border"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {title && (
          <h3 className="text-lg font-medium text-gray-900 mb-4 dark:text-white">
            {title}
          </h3>
        )}
        <div className="h-64 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </motion.div>
    );
  }

  const chartProps = {
    data,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: document.documentElement.classList.contains('dark') ? '#fff' : '#000'
          }
        }
      },
      ...options
    }
  };

  return (
    <motion.div 
      className="bg-white p-6 rounded-lg shadow dark:bg-background dark:border dark:border-border"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {title && (
        <h3 className="text-lg font-medium text-gray-900 mb-4 dark:text-white">
          {title}
        </h3>
      )}
      <div style={{ height: `${height}px` }}>
        {type === 'bar' && <Bar {...chartProps} />}
        {type === 'line' && <Line {...chartProps} />}
        {type === 'pie' && <Pie {...chartProps} />}
        {type === 'doughnut' && <Doughnut {...chartProps} />}
      </div>
    </motion.div>
  );
}