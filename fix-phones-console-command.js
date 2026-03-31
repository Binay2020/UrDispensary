// ============================================
// PHONE NUMBER E.164 FIX - CONSOLE COMMAND
// ============================================
// Copy and paste this entire script into your browser console
// to fix all phone numbers to E.164 format immediately
//
// Usage:
// 1. Open browser console (F12 or Ctrl+Shift+I)
// 2. Copy this entire file
// 3. Paste into console
// 4. Press Enter
// 5. Reload page
// ============================================

(function() {
  console.log("🔧 Starting E.164 Phone Number Fix...\n");

  // Helper function to format phone to E.164
  function formatToE164(phone, defaultCountryCode = "1") {
    if (!phone) return null;

    // Remove all non-digit characters
    let cleaned = phone.replace(/\D/g, "");

    if (!cleaned) return null;

    // If already has country code (11+ digits for US)
    if (cleaned.length >= 11) {
      if (cleaned.startsWith("1") && cleaned.length === 11) {
        return `+${cleaned}`;
      }
      return `+${cleaned}`;
    }

    // If 10 digits (US/Canada without country code)
    if (cleaned.length === 10) {
      return `+${defaultCountryCode}${cleaned}`;
    }

    // Too short, invalid
    if (cleaned.length < 10) {
      console.warn(`⚠️ Phone too short: ${phone} (${cleaned})`);
      return null;
    }

    // Default: prepend country code
    return `+${defaultCountryCode}${cleaned}`;
  }

  // Validate E.164 format
  function isValidE164(phone) {
    if (!phone) return false;
    const e164Regex = /^\+[1-9]\d{1,14}$/;
    return e164Regex.test(phone);
  }

  let totalFixed = 0;
  const fixes = [];

  // ============================================
  // 1. FIX USER REGISTRATION
  // ============================================
  console.log("1️⃣ Checking user registration...");
  try {
    const userReg = localStorage.getItem("userRegistration");
    if (userReg) {
      const data = JSON.parse(userReg);
      if (data.phone && !isValidE164(data.phone)) {
        const original = data.phone;
        const formatted = formatToE164(data.phone);
        if (formatted) {
          data.phone = formatted;
          localStorage.setItem("userRegistration", JSON.stringify(data));
          totalFixed++;
          fixes.push(`✅ User registration: ${original} → ${formatted}`);
          console.log(`   ✅ Fixed: ${original} → ${formatted}`);
        } else {
          console.error(`   ❌ Could not format: ${original}`);
        }
      } else if (data.phone) {
        console.log(`   ✓ Already E.164: ${data.phone}`);
      } else {
        console.log("   ⚠️ No phone number found");
      }
    } else {
      console.log("   ℹ️ No user registration found");
    }
  } catch (e) {
    console.error("   ❌ Error:", e);
  }

  // ============================================
  // 2. FIX APPOINTMENTS
  // ============================================
  console.log("\n2️⃣ Checking appointments...");
  try {
    const appointmentsData = localStorage.getItem("appointments");
    if (appointmentsData) {
      const appointments = JSON.parse(appointmentsData);
      let aptFixed = 0;

      appointments.forEach((apt, index) => {
        if (apt.patientPhone && !isValidE164(apt.patientPhone)) {
          const original = apt.patientPhone;
          const formatted = formatToE164(apt.patientPhone);
          if (formatted) {
            appointments[index].patientPhone = formatted;
            aptFixed++;
            totalFixed++;
            fixes.push(`✅ Appointment ${apt.id}: ${original} → ${formatted}`);
            console.log(`   ✅ ${apt.id}: ${original} → ${formatted}`);
          } else {
            console.error(`   ❌ Could not format ${apt.id}: ${original}`);
          }
        } else if (apt.patientPhone) {
          console.log(`   ✓ ${apt.id}: Already E.164`);
        }
      });

      if (aptFixed > 0) {
        localStorage.setItem("appointments", JSON.stringify(appointments));
        console.log(`   📊 Fixed ${aptFixed} appointments`);
      } else {
        console.log("   ✓ All appointments already E.164");
      }
    } else {
      console.log("   ℹ️ No appointments found");
    }
  } catch (e) {
    console.error("   ❌ Error:", e);
  }

  // ============================================
  // 3. FIX SCHEDULED VAPI CALLS
  // ============================================
  console.log("\n3️⃣ Checking scheduled VAPI calls...");
  try {
    const vapiCalls = localStorage.getItem("scheduledVapiCalls");
    if (vapiCalls) {
      const calls = JSON.parse(vapiCalls);
      let callsFixed = 0;

      calls.forEach((call, index) => {
        if (call.patientPhone && !isValidE164(call.patientPhone)) {
          const original = call.patientPhone;
          const formatted = formatToE164(call.patientPhone);
          if (formatted) {
            calls[index].patientPhone = formatted;
            callsFixed++;
            totalFixed++;
            fixes.push(`✅ VAPI call ${call.callId}: ${original} → ${formatted}`);
            console.log(`   ✅ ${call.callId}: ${original} → ${formatted}`);
          } else {
            console.error(`   ❌ Could not format ${call.callId}: ${original}`);
          }
        } else if (call.patientPhone) {
          console.log(`   ✓ ${call.callId}: Already E.164`);
        }
      });

      if (callsFixed > 0) {
        localStorage.setItem("scheduledVapiCalls", JSON.stringify(calls));
        console.log(`   📊 Fixed ${callsFixed} VAPI calls`);
      } else {
        console.log("   ✓ All VAPI calls already E.164");
      }
    } else {
      console.log("   ℹ️ No scheduled VAPI calls found");
    }
  } catch (e) {
    console.error("   ❌ Error:", e);
  }

  // ============================================
  // 4. FIX MEDICAL HISTORY EMERGENCY CONTACT
  // ============================================
  console.log("\n4️⃣ Checking medical history emergency contact...");
  try {
    const medicalHistory = localStorage.getItem("medicalHistory");
    if (medicalHistory) {
      const data = JSON.parse(medicalHistory);
      if (data.emergencyContactPhone && !isValidE164(data.emergencyContactPhone)) {
        const original = data.emergencyContactPhone;
        const formatted = formatToE164(data.emergencyContactPhone);
        if (formatted) {
          data.emergencyContactPhone = formatted;
          localStorage.setItem("medicalHistory", JSON.stringify(data));
          totalFixed++;
          fixes.push(`✅ Emergency contact: ${original} → ${formatted}`);
          console.log(`   ✅ Fixed: ${original} → ${formatted}`);
        } else {
          console.error(`   ❌ Could not format: ${original}`);
        }
      } else if (data.emergencyContactPhone) {
        console.log(`   ✓ Already E.164: ${data.emergencyContactPhone}`);
      } else {
        console.log("   ⚠️ No emergency contact phone found");
      }
    } else {
      console.log("   ℹ️ No medical history found");
    }
  } catch (e) {
    console.error("   ❌ Error:", e);
  }

  // ============================================
  // SUMMARY
  // ============================================
  console.log("\n" + "=".repeat(50));
  console.log("📊 SUMMARY");
  console.log("=".repeat(50));
  
  if (totalFixed > 0) {
    console.log(`\n✅ Successfully fixed ${totalFixed} phone number(s)!\n`);
    console.log("📋 Changes made:");
    fixes.forEach(fix => console.log(fix));
    console.log("\n🔄 Please reload the page for changes to take effect.");
    console.log("   Run: location.reload()");
  } else {
    console.log("\n✓ All phone numbers are already in E.164 format!");
    console.log("   No changes needed.");
  }

  console.log("\n" + "=".repeat(50));
  
  // Mark migration as complete
  localStorage.setItem("migrationComplete", new Date().toISOString());

  // Return summary
  return {
    success: true,
    totalFixed,
    fixes,
    message: totalFixed > 0 
      ? `Fixed ${totalFixed} phone numbers. Reload page to apply.` 
      : "All phone numbers already E.164 format."
  };
})();

// ============================================
// VERIFICATION COMMANDS
// ============================================
// After running the fix, verify with these commands:
//
// 1. Check user phone:
//    JSON.parse(localStorage.getItem("userRegistration")).phone
//
// 2. Check all appointments:
//    JSON.parse(localStorage.getItem("appointments")).map(a => ({ id: a.id, phone: a.patientPhone }))
//
// 3. Check VAPI calls:
//    JSON.parse(localStorage.getItem("scheduledVapiCalls")).map(c => ({ id: c.callId, phone: c.patientPhone }))
//
// All should start with "+"!
// ============================================
