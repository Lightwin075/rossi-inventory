import cron from 'node-cron';
import { runScheduledAlertChecks, runDailyAlertChecks } from '@/lib/cron';

/**
 * Initialize scheduled jobs
 * This should be called when the application starts
 */
export function initializeScheduledJobs() {
  // Run alert checks every hour
  cron.schedule('0 * * * *', async () => {
    console.log('Running hourly alert checks...');
    await runScheduledAlertChecks();
  });

  // Run daily alert checks at 1 AM
  cron.schedule('0 1 * * *', async () => {
    console.log('Running daily alert checks...');
    await runDailyAlertChecks();
  });

  console.log('Scheduled jobs initialized');
}