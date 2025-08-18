import { runAllAlertChecks } from '@/lib/alerts';

/**
 * Run scheduled alert checks
 * This function should be called periodically (e.g., every hour)
 */
export async function runScheduledAlertChecks() {
  console.log('Running scheduled alert checks...');
  
  try {
    // Run all alert checks
    await runAllAlertChecks();
    
    console.log('Scheduled alert checks completed successfully');
  } catch (error) {
    console.error('Error running scheduled alert checks:', error);
  }
}

/**
 * Run daily alert checks
 * This function should be called once per day
 */
export async function runDailyAlertChecks() {
  console.log('Running daily alert checks...');
  
  try {
    // Run all alert checks
    await runAllAlertChecks();
    
    console.log('Daily alert checks completed successfully');
  } catch (error) {
    console.error('Error running daily alert checks:', error);
  }
}