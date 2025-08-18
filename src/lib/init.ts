import { initializeScheduledJobs } from '@/lib/scheduler';

/**
 * Initialize application services
 * This should be called when the application starts
 */
export async function initializeApp() {
  console.log('Initializing application services...');
  
  // Initialize scheduled jobs
  initializeScheduledJobs();
  
  console.log('Application services initialized');
}