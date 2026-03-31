/**
 * Data Migration Utility - Convert all existing phone numbers to E.164 format (Australian +61)
 * This fixes the VAPI E.164 error by updating all localStorage data
 */

import { formatToE164, isValidE164 } from "./phoneUtils";

interface MigrationResult {
  success: boolean;
  migratedCount: number;
  errors: string[];
  details: string[];
}

/**
 * Migrate all phone numbers in localStorage to E.164 format (Australian +61)
 * This should run automatically on app startup
 */
export function migrateAllPhoneNumbers(): MigrationResult {
  const result: MigrationResult = {
    success: true,
    migratedCount: 0,
    errors: [],
    details: [],
  };

  console.log("🔄 Starting phone number migration to E.164 format (Australian +61)...");

  try {
    // 1. Migrate user registration data
    const userReg = localStorage.getItem("userRegistration");
    if (userReg) {
      try {
        const data = JSON.parse(userReg);
        if (data.phone) {
          const originalPhone = data.phone;
          // Always try to format, even if it looks like E.164
          const formatted = formatToE164(data.phone, "61"); // Force Australian format
          if (formatted && formatted !== originalPhone) {
            data.phone = formatted;
            localStorage.setItem("userRegistration", JSON.stringify(data));
            result.migratedCount++;
            result.details.push(`✅ User registration: ${originalPhone} → ${formatted}`);
            console.log(`✅ Migrated user registration phone: ${originalPhone} → ${formatted}`);
          } else if (formatted) {
            result.details.push(`✓ User registration already correct: ${formatted}`);
          } else {
            result.errors.push(`❌ Could not format user registration phone: ${originalPhone}`);
          }
        }
      } catch (e) {
        result.errors.push(`Error migrating user registration: ${e}`);
      }
    }

    // 2. Migrate appointments
    const appointmentsData = localStorage.getItem("appointments");
    if (appointmentsData) {
      try {
        const appointments = JSON.parse(appointmentsData);
        let appointmentsMigrated = 0;

        appointments.forEach((apt: any, index: number) => {
          if (apt.patientPhone) {
            const originalPhone = apt.patientPhone;
            // Always try to format, even if it looks like E.164
            const formatted = formatToE164(apt.patientPhone, "61"); // Force Australian format
            if (formatted && formatted !== originalPhone) {
              appointments[index].patientPhone = formatted;
              appointmentsMigrated++;
              result.details.push(`✅ Appointment ${apt.id}: ${originalPhone} → ${formatted}`);
              console.log(`✅ Migrated appointment ${apt.id} phone: ${originalPhone} → ${formatted}`);
            } else if (formatted) {
              result.details.push(`✓ Appointment ${apt.id} already correct: ${formatted}`);
            } else {
              result.errors.push(`❌ Could not format appointment ${apt.id} phone: ${originalPhone}`);
            }
          }
        });

        if (appointmentsMigrated > 0) {
          localStorage.setItem("appointments", JSON.stringify(appointments));
          result.migratedCount += appointmentsMigrated;
          console.log(`✅ Migrated ${appointmentsMigrated} appointments`);
        }
      } catch (e) {
        result.errors.push(`Error migrating appointments: ${e}`);
      }
    }

    // 3. Migrate scheduled VAPI calls
    const vapiCalls = localStorage.getItem("scheduledVapiCalls");
    if (vapiCalls) {
      try {
        const calls = JSON.parse(vapiCalls);
        let callsMigrated = 0;

        calls.forEach((call: any, index: number) => {
          if (call.patientPhone) {
            const originalPhone = call.patientPhone;
            // Always try to format, even if it looks like E.164
            const formatted = formatToE164(call.patientPhone, "61"); // Force Australian format
            if (formatted && formatted !== originalPhone) {
              calls[index].patientPhone = formatted;
              callsMigrated++;
              result.details.push(`✅ VAPI call ${call.callId}: ${originalPhone} → ${formatted}`);
              console.log(`✅ Migrated VAPI call ${call.callId} phone: ${originalPhone} → ${formatted}`);
            } else if (formatted) {
              result.details.push(`✓ VAPI call ${call.callId} already correct: ${formatted}`);
            } else {
              result.errors.push(`❌ Could not format VAPI call ${call.callId} phone: ${originalPhone}`);
            }
          }
        });

        if (callsMigrated > 0) {
          localStorage.setItem("scheduledVapiCalls", JSON.stringify(calls));
          result.migratedCount += callsMigrated;
          console.log(`✅ Migrated ${callsMigrated} scheduled VAPI calls`);
        }
      } catch (e) {
        result.errors.push(`Error migrating VAPI calls: ${e}`);
      }
    }

    // 4. Migrate medical history emergency contact
    const medicalHistory = localStorage.getItem("medicalHistory");
    if (medicalHistory) {
      try {
        const data = JSON.parse(medicalHistory);
        if (data.emergencyContactPhone) {
          const originalPhone = data.emergencyContactPhone;
          // Always try to format, even if it looks like E.164
          const formatted = formatToE164(data.emergencyContactPhone, "61"); // Force Australian format
          if (formatted && formatted !== originalPhone) {
            data.emergencyContactPhone = formatted;
            localStorage.setItem("medicalHistory", JSON.stringify(data));
            result.migratedCount++;
            result.details.push(`✅ Emergency contact: ${originalPhone} → ${formatted}`);
            console.log(`✅ Migrated emergency contact phone: ${originalPhone} → ${formatted}`);
          } else if (formatted) {
            result.details.push(`✓ Emergency contact already correct: ${formatted}`);
          } else {
            result.errors.push(`❌ Could not format emergency contact phone: ${originalPhone}`);
          }
        }
      } catch (e) {
        result.errors.push(`Error migrating medical history: ${e}`);
      }
    }

    // 5. Check for any other phone numbers in localStorage
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;

      // Skip already processed keys
      if ([
        "userRegistration",
        "appointments",
        "scheduledVapiCalls",
        "medicalHistory",
        "vapiSettings",
        "isLoggedIn",
        "userEmail",
        "theme",
        "migrationComplete",
      ].includes(key)) {
        continue;
      }

      try {
        const value = localStorage.getItem(key);
        if (value) {
          const data = JSON.parse(value);
          
          // Recursively check for phone fields
          const phoneFields = findPhoneFields(data);
          if (phoneFields.length > 0) {
            console.log(`⚠️ Found potential phone fields in ${key}:`, phoneFields);
            result.details.push(`⚠️ Check ${key} for phone fields: ${phoneFields.join(", ")}`);
          }
        }
      } catch (e) {
        // Not JSON, skip
      }
    }

    // Mark migration as complete
    localStorage.setItem("migrationComplete", new Date().toISOString());

    console.log(`✅ Migration complete! Migrated ${result.migratedCount} phone numbers`);
    
    if (result.errors.length > 0) {
      console.error("❌ Migration errors:", result.errors);
      result.success = false;
    }

  } catch (error) {
    console.error("❌ Fatal migration error:", error);
    result.success = false;
    result.errors.push(`Fatal error: ${error}`);
  }

  return result;
}

/**
 * Recursively find fields that might contain phone numbers
 */
function findPhoneFields(obj: any, path: string = ""): string[] {
  const phoneFields: string[] = [];

  if (typeof obj !== "object" || obj === null) {
    return phoneFields;
  }

  for (const key in obj) {
    const fullPath = path ? `${path}.${key}` : key;
    
    // Check if field name suggests it's a phone number
    if (key.toLowerCase().includes("phone") || key.toLowerCase().includes("mobile")) {
      const value = obj[key];
      if (typeof value === "string" && value) {
        phoneFields.push(`${fullPath}: ${value}`);
      }
    }

    // Recurse into nested objects
    if (typeof obj[key] === "object") {
      phoneFields.push(...findPhoneFields(obj[key], fullPath));
    }
  }

  return phoneFields;
}

/**
 * Force re-migration (useful for testing or fixing issues)
 */
export function forceMigration(): MigrationResult {
  localStorage.removeItem("migrationComplete");
  return migrateAllPhoneNumbers();
}

/**
 * Check if migration has been run
 */
export function hasMigrationRun(): boolean {
  return localStorage.getItem("migrationComplete") !== null;
}

/**
 * Get migration status
 */
export function getMigrationStatus(): {
  hasRun: boolean;
  completedAt: string | null;
  needsMigration: boolean;
} {
  const completedAt = localStorage.getItem("migrationComplete");
  
  // Check if there are any non-E.164 phone numbers
  let needsMigration = false;
  
  try {
    // Quick check user registration
    const userReg = localStorage.getItem("userRegistration");
    if (userReg) {
      const data = JSON.parse(userReg);
      if (data.phone && !isValidE164(data.phone)) {
        needsMigration = true;
      }
    }

    // Quick check appointments
    const appointments = localStorage.getItem("appointments");
    if (appointments && !needsMigration) {
      const apts = JSON.parse(appointments);
      for (const apt of apts) {
        if (apt.patientPhone && !isValidE164(apt.patientPhone)) {
          needsMigration = true;
          break;
        }
      }
    }
  } catch (e) {
    console.error("Error checking migration status:", e);
  }

  return {
    hasRun: completedAt !== null,
    completedAt,
    needsMigration,
  };
}