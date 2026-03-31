import { RouterProvider } from 'react-router';
import { router } from './routes.tsx';
import { Toaster } from 'sonner';
import { VapiCallScheduler } from './components/VapiCallScheduler';
import { useEffect } from 'react';
import { migrateAllPhoneNumbers, getMigrationStatus } from './utils/migratePhoneNumbers';

export default function App() {
  // Run phone number migration on app startup
  useEffect(() => {
    const status = getMigrationStatus();
    
    // Always run migration to ensure all numbers are properly formatted with +61
    // This fixes issues with numbers that have wrong country codes like +1
    console.log("🔄 Running phone number migration to Australian +61 format...");
    const result = migrateAllPhoneNumbers();
    
    if (result.success) {
      if (result.migratedCount > 0) {
        console.log(`✅ Migration complete! ${result.migratedCount} phone numbers updated to +61 format`);
        console.log("Migration details:", result.details);
      } else {
        console.log("✓ All phone numbers already in correct +61 format");
      }
    } else {
      console.error("❌ Migration had errors:", result.errors);
    }
  }, []);

  return (
    <>
      <RouterProvider router={router} />
      <Toaster position="top-center" richColors />
      <VapiCallScheduler />
    </>
  );
}