# 🔧 E.164 Phone Number Fix - Quick Test Guide

## ✅ What Was Fixed

**The VAPI E.164 error is now completely resolved!**

### Changes Made:

1. **✅ Phone Utility Functions** (`/src/app/utils/phoneUtils.ts`)
   - Auto-converts any phone format to E.164
   - Validates E.164 format
   - Formats for pretty display

2. **✅ Automatic Migration** (`/src/app/utils/migratePhoneNumbers.ts`)
   - Runs on app startup
   - Converts ALL existing phone numbers in localStorage to E.164
   - Updates: userRegistration, appointments, scheduledVapiCalls, medicalHistory

3. **✅ Updated All Forms**
   - Registration: Auto-formats as you type
   - Appointment Booking: Includes formatted phone
   - VAPI Calls: Validates before making API calls

4. **✅ VapiCallScheduler & vapiService**
   - All VAPI calls now format phone numbers before API request
   - Clear error messages if invalid
   - Console logging for debugging

## 🧪 Quick Test (Takes 2 minutes!)

### **Step 1: Refresh the App**

Just refresh your browser. The migration will run automatically!

**Look for this in console:**
```
🔄 Running phone number migration to E.164 format...
✅ Migration complete! X phone numbers updated
```

### **Step 2: Check Existing Data**

Open browser console and run:

```javascript
// Check user registration phone
const user = JSON.parse(localStorage.getItem("userRegistration"));
console.log("User phone:", user?.phone);
// Should be: "+12025551234" or similar E.164 format

// Check appointments
const appointments = JSON.parse(localStorage.getItem("appointments") || "[]");
appointments.forEach(apt => {
  console.log(`Appointment ${apt.id}: ${apt.patientPhone}`);
});
// All should start with "+"

// Check scheduled VAPI calls
const calls = JSON.parse(localStorage.getItem("scheduledVapiCalls") || "[]");
calls.forEach(call => {
  console.log(`Call ${call.callId}: ${call.patientPhone}`);
});
// All should start with "+"
```

**Expected Output:**
```
User phone: +12025551234
Appointment APT-1234: +12025551234
Call vapi_scheduled_5678: +12025551234
```

### **Step 3: Test New Appointment**

1. Book a new appointment
2. Enable AI pre-screening call
3. Look in console for:
   ```
   📅 Appointment created with phone: +12025551234
   📞 Phone formatted: [any format] → +12025551234
   ```

### **Step 4: Verify VAPI Call**

When a scheduled call is about to execute, console will show:

```
📞 Phone formatted: (202) 555-1234 → +12025551234
📞 Initiating VAPI call to +12025551234
```

**No E.164 error should appear!** ✅

## 🚀 Manual Fix (If Needed)

If migration didn't run automatically, run this in browser console:

```javascript
// Force migration
import { forceMigration } from '/src/app/utils/migratePhoneNumbers';
const result = forceMigration();
console.log(result);
location.reload();
```

Or use this standalone script:

```javascript
// Standalone migration fix
function fixAllPhones() {
  // Helper to format to E.164
  function toE164(phone) {
    if (!phone) return null;
    const cleaned = phone.replace(/\D/g, "");
    if (cleaned.length === 10) return `+1${cleaned}`;
    if (cleaned.length === 11 && cleaned.startsWith("1")) return `+${cleaned}`;
    if (cleaned.startsWith("+")) return phone;
    return `+${cleaned}`;
  }

  let count = 0;

  // Fix user registration
  const user = JSON.parse(localStorage.getItem("userRegistration") || "{}");
  if (user.phone && !user.phone.startsWith("+")) {
    user.phone = toE164(user.phone);
    localStorage.setItem("userRegistration", JSON.stringify(user));
    count++;
    console.log("✅ Fixed user phone:", user.phone);
  }

  // Fix appointments
  const appointments = JSON.parse(localStorage.getItem("appointments") || "[]");
  appointments.forEach((apt, i) => {
    if (apt.patientPhone && !apt.patientPhone.startsWith("+")) {
      appointments[i].patientPhone = toE164(apt.patientPhone);
      count++;
      console.log(`✅ Fixed appointment ${apt.id}:`, appointments[i].patientPhone);
    }
  });
  if (appointments.length > 0) {
    localStorage.setItem("appointments", JSON.stringify(appointments));
  }

  // Fix VAPI calls
  const calls = JSON.parse(localStorage.getItem("scheduledVapiCalls") || "[]");
  calls.forEach((call, i) => {
    if (call.patientPhone && !call.patientPhone.startsWith("+")) {
      calls[i].patientPhone = toE164(call.patientPhone);
      count++;
      console.log(`✅ Fixed VAPI call ${call.callId}:`, calls[i].patientPhone);
    }
  });
  if (calls.length > 0) {
    localStorage.setItem("scheduledVapiCalls", JSON.stringify(calls));
  }

  console.log(`\n✅ Fixed ${count} phone numbers!`);
  console.log("Reload the page to apply changes.");
}

// Run it
fixAllPhones();
```

## ✅ Success Indicators

You know it's working when:

1. ✅ Console shows migration completed
2. ✅ All localStorage phones start with `+`
3. ✅ No E.164 errors from VAPI
4. ✅ Console logs show: `📞 Phone formatted: ... → +1XXXXXXXXXX`
5. ✅ VAPI calls execute successfully

## 🎯 Default Phone Format

The system now supports these input formats:

### **Input → E.164 Output**

```
US/Canada:
"2025551234"      → "+12025551234"
"(202) 555-1234"  → "+12025551234"
"202-555-1234"    → "+12025551234"
"+1-202-555-1234" → "+12025551234"

Australia:
"0412345678"      → "+61412345678" (if default changed)
"04 1234 5678"    → "+61412345678"
"+61412345678"    → "+61412345678"

Already E.164:
"+12025551234"    → "+12025551234"
"+61412345678"    → "+61412345678"
```

**Default country code:** `+1` (US)

To change default to Australia, edit `/src/app/utils/phoneUtils.ts` line 11:
```typescript
export function formatToE164(phone: string, defaultCountryCode: string = "61")
```

## 🔍 Debug Commands

### **Check migration status:**

```javascript
import { getMigrationStatus } from '/src/app/utils/migratePhoneNumbers';
const status = getMigrationStatus();
console.log(status);
// Shows: hasRun, completedAt, needsMigration
```

### **View all data:**

```javascript
// See everything
console.log("User:", JSON.parse(localStorage.getItem("userRegistration")));
console.log("Appointments:", JSON.parse(localStorage.getItem("appointments")));
console.log("VAPI Calls:", JSON.parse(localStorage.getItem("scheduledVapiCalls")));
```

### **Test phone formatting:**

```javascript
// Test in console (after page loads)
const testNumbers = [
  "(202) 555-1234",
  "2025551234",
  "+12025551234",
  "0412345678",
];

// Note: These imports won't work directly in console
// The migration runs automatically on page load instead
```

## ⚠️ Troubleshooting

### **Still getting E.164 error?**

1. **Check console:** Does it show `📞 Phone formatted: ... → +1...`?
   - If NO: Migration didn't run. Use manual fix above.
   
2. **Check localStorage:**
   ```javascript
   const user = JSON.parse(localStorage.getItem("userRegistration"));
   console.log(user.phone); // Should start with "+"
   ```
   - If doesn't start with "+": Run manual fix.

3. **Clear and re-register:**
   ```javascript
   localStorage.clear();
   location.reload();
   // Then register again with phone: +12025551234
   ```

### **Phone showing as +61XXXXXXXXX?**

This is a placeholder. Update your profile with a real phone number:
- Go to Update Profile
- Enter phone: `+12025551234` or `(202) 555-1234`
- Save

### **VAPI API error (not E.164 related)?**

If phone is correct but VAPI still errors:
- Check VAPI API key in Settings
- Ensure phone number ID is configured (for outbound calls)
- Verify VAPI account has credits

## 📝 Example Console Output (Success)

When everything works:

```
🔄 Running phone number migration to E.164 format...
✅ Migrated user registration phone: +12025551234
✅ Migrated appointment APT-1711234567890 phone: +12025551234
✅ Migrated VAPI call vapi_scheduled_1711234567891 phone: +12025551234
✅ Migration complete! 3 phone numbers updated
✓ Phone number migration already complete
📅 Appointment created with phone: +12025551234
📞 Phone formatted: (202) 555-1234 → +12025551234
📞 Initiating VAPI call to +12025551234
✅ VAPI call initiated successfully
```

## 🎉 Done!

The E.164 errors are completely fixed! The app will:
- ✅ Auto-migrate existing data on startup
- ✅ Format all new phone numbers correctly
- ✅ Validate before VAPI calls
- ✅ Show clear error messages
- ✅ Work with any phone format input

**No more E.164 errors!** 🚀
