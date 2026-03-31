// ============================================
// E.164 FIX VERIFICATION SCRIPT
// ============================================
// Run this in browser console to verify the fix
// ============================================

(function() {
  console.log("\n" + "=".repeat(60));
  console.log("🔍 E.164 PHONE NUMBER FIX VERIFICATION");
  console.log("=".repeat(60) + "\n");

  let totalIssues = 0;
  let totalChecked = 0;
  const issues = [];
  const success = [];

  // Helper to check E.164
  function isE164(phone) {
    if (!phone) return false;
    return /^\+[1-9]\d{1,14}$/.test(phone);
  }

  // ============================================
  // 1. CHECK USER REGISTRATION
  // ============================================
  console.log("1️⃣ Checking User Registration...");
  try {
    const userReg = localStorage.getItem("userRegistration");
    if (userReg) {
      const data = JSON.parse(userReg);
      totalChecked++;
      
      if (data.phone) {
        if (isE164(data.phone)) {
          success.push(`✅ User phone: ${data.phone}`);
          console.log(`   ✅ ${data.phone} - Valid E.164`);
        } else {
          totalIssues++;
          issues.push(`❌ User phone: ${data.phone} - NOT E.164 format`);
          console.log(`   ❌ ${data.phone} - NOT E.164 format`);
        }
      } else {
        console.log("   ⚠️ No phone number set");
      }
    } else {
      console.log("   ℹ️ No user registration found");
    }
  } catch (e) {
    console.error("   ❌ Error:", e);
  }

  // ============================================
  // 2. CHECK APPOINTMENTS
  // ============================================
  console.log("\n2️⃣ Checking Appointments...");
  try {
    const appointmentsData = localStorage.getItem("appointments");
    if (appointmentsData) {
      const appointments = JSON.parse(appointmentsData);
      console.log(`   Found ${appointments.length} appointment(s)`);

      appointments.forEach((apt, i) => {
        totalChecked++;
        
        if (apt.patientPhone) {
          if (isE164(apt.patientPhone)) {
            success.push(`✅ Appointment ${apt.id}: ${apt.patientPhone}`);
            console.log(`   ✅ [${i+1}] ${apt.id}: ${apt.patientPhone}`);
          } else {
            totalIssues++;
            issues.push(`❌ Appointment ${apt.id}: ${apt.patientPhone} - NOT E.164`);
            console.log(`   ❌ [${i+1}] ${apt.id}: ${apt.patientPhone} - NOT E.164`);
          }
        } else {
          totalIssues++;
          issues.push(`❌ Appointment ${apt.id}: Missing phone number`);
          console.log(`   ❌ [${i+1}] ${apt.id}: No phone number`);
        }
      });
    } else {
      console.log("   ℹ️ No appointments found");
    }
  } catch (e) {
    console.error("   ❌ Error:", e);
  }

  // ============================================
  // 3. CHECK SCHEDULED VAPI CALLS
  // ============================================
  console.log("\n3️⃣ Checking Scheduled VAPI Calls...");
  try {
    const vapiCalls = localStorage.getItem("scheduledVapiCalls");
    if (vapiCalls) {
      const calls = JSON.parse(vapiCalls);
      console.log(`   Found ${calls.length} scheduled call(s)`);

      calls.forEach((call, i) => {
        totalChecked++;
        
        if (call.patientPhone) {
          if (isE164(call.patientPhone)) {
            success.push(`✅ VAPI call ${call.callId}: ${call.patientPhone}`);
            console.log(`   ✅ [${i+1}] ${call.callId}: ${call.patientPhone}`);
          } else {
            totalIssues++;
            issues.push(`❌ VAPI call ${call.callId}: ${call.patientPhone} - NOT E.164`);
            console.log(`   ❌ [${i+1}] ${call.callId}: ${call.patientPhone} - NOT E.164`);
          }
        } else {
          totalIssues++;
          issues.push(`❌ VAPI call ${call.callId}: Missing phone number`);
          console.log(`   ❌ [${i+1}] ${call.callId}: No phone number`);
        }
      });
    } else {
      console.log("   ℹ️ No scheduled VAPI calls found");
    }
  } catch (e) {
    console.error("   ❌ Error:", e);
  }

  // ============================================
  // 4. CHECK MEDICAL HISTORY
  // ============================================
  console.log("\n4️⃣ Checking Medical History Emergency Contact...");
  try {
    const medicalHistory = localStorage.getItem("medicalHistory");
    if (medicalHistory) {
      const data = JSON.parse(medicalHistory);
      totalChecked++;
      
      if (data.emergencyContactPhone) {
        if (isE164(data.emergencyContactPhone)) {
          success.push(`✅ Emergency contact: ${data.emergencyContactPhone}`);
          console.log(`   ✅ ${data.emergencyContactPhone} - Valid E.164`);
        } else {
          totalIssues++;
          issues.push(`❌ Emergency contact: ${data.emergencyContactPhone} - NOT E.164`);
          console.log(`   ❌ ${data.emergencyContactPhone} - NOT E.164 format`);
        }
      } else {
        console.log("   ⚠️ No emergency contact phone set");
      }
    } else {
      console.log("   ℹ️ No medical history found");
    }
  } catch (e) {
    console.error("   ❌ Error:", e);
  }

  // ============================================
  // 5. CHECK MIGRATION STATUS
  // ============================================
  console.log("\n5️⃣ Checking Migration Status...");
  const migrationComplete = localStorage.getItem("migrationComplete");
  if (migrationComplete) {
    const date = new Date(migrationComplete);
    console.log(`   ✅ Migration completed at: ${date.toLocaleString()}`);
  } else {
    console.log("   ⚠️ Migration has not run yet");
    console.log("   💡 Refresh the page to trigger automatic migration");
  }

  // ============================================
  // SUMMARY
  // ============================================
  console.log("\n" + "=".repeat(60));
  console.log("📊 VERIFICATION SUMMARY");
  console.log("=".repeat(60));
  
  console.log(`\nTotal items checked: ${totalChecked}`);
  console.log(`Valid E.164 format: ${success.length}`);
  console.log(`Issues found: ${totalIssues}`);

  if (totalIssues === 0 && totalChecked > 0) {
    console.log("\n✅ SUCCESS! All phone numbers are in E.164 format!");
    console.log("   No E.164 errors should occur.");
  } else if (totalIssues === 0 && totalChecked === 0) {
    console.log("\n⚠️ No data found to verify.");
    console.log("   💡 Register a user and book an appointment first.");
  } else {
    console.log(`\n❌ ISSUES FOUND! ${totalIssues} phone number(s) need fixing.`);
    console.log("\n📋 Issues:");
    issues.forEach(issue => console.log(`   ${issue}`));
    
    console.log("\n🔧 FIX STEPS:");
    console.log("   1. Copy the manual fix script from /fix-phones-console-command.js");
    console.log("   2. Paste it into this console");
    console.log("   3. Press Enter");
    console.log("   4. Reload the page: location.reload()");
  }

  console.log("\n" + "=".repeat(60));

  // Return detailed results
  return {
    totalChecked,
    totalIssues,
    success,
    issues,
    migrationComplete: migrationComplete !== null,
    allValid: totalIssues === 0 && totalChecked > 0,
  };
})();

// ============================================
// QUICK FIX COMMANDS
// ============================================
// If issues found, run these commands:
//
// 1. Show all phone numbers:
//    JSON.parse(localStorage.getItem("userRegistration"))?.phone
//    JSON.parse(localStorage.getItem("appointments"))?.map(a => ({id: a.id, phone: a.patientPhone}))
//    JSON.parse(localStorage.getItem("scheduledVapiCalls"))?.map(c => ({id: c.callId, phone: c.patientPhone}))
//
// 2. Force migration:
//    localStorage.removeItem("migrationComplete"); location.reload();
//
// 3. Manual fix:
//    See /fix-phones-console-command.js
//
// 4. Start fresh:
//    localStorage.clear(); location.reload();
// ============================================
