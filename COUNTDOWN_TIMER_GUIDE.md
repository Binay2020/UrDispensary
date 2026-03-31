# 🎯 Pre-Screening Call Countdown Timer - Complete Guide

## ✨ What's New

### **Prominent Countdown Timer**
A large, impossible-to-miss countdown timer now appears at the top of your Dashboard showing:
- ⏱️ **Real-time countdown** (updates every second)
- 📱 **Patient & appointment details**
- 🎨 **Color-coded status**:
  - **Blue** - Call scheduled (more than 5 minutes away)
  - **Orange** - Call imminent (less than 5 minutes)
  - **Purple (pulsing)** - Calling NOW!
- 📊 **Progress bar** showing time until call
- 🔍 **Debug info** for testing (expandable section)

## 🚀 How to Test

### **Quick Test (Schedule a call for 2 minutes from now)**

1. **Book an appointment:**
   ```
   Go to Dashboard → Book Appointment
   Fill out patient details
   Set appointment time for TODAY, 1 hour from now
   ```

2. **Set custom call time:**
   ```
   In "AI Pre-Screening Call" section:
   ✅ Enable AI call
   📍 Click "Choose Custom Time"
   ⏰ Click "Or set exact time"
   Set time to 2 MINUTES FROM NOW
   Click "Set Time"
   ```

3. **Complete booking:**
   ```
   Review & Submit
   View Confirmation
   ```

4. **Watch the countdown:**
   ```
   Go to Dashboard
   See big countdown timer at top
   Watch it count down: 2m 0s → 1m 59s → 1m 58s...
   ```

5. **At T-minus 5 minutes:**
   ```
   Timer turns ORANGE
   Message: "Call starting soon!"
   ```

6. **At T-minus 0 (call time!):**
   ```
   Timer turns PURPLE and PULSES
   Text says "🔴 AI CALLING NOW"
   Message: "Call in progress! Please answer the phone"
   ```

### **Using Browser Console to Test Instantly**

Open browser console (F12) and run:

```javascript
// Create a test appointment 3 minutes from now
const now = new Date();
const appointmentTime = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour from now
const callTime = new Date(now.getTime() + 3 * 60 * 1000); // 3 minutes from now

const testCall = {
  callId: "test_call_" + Date.now(),
  appointmentId: "test_apt_" + Date.now(),
  patientName: "Test Patient",
  patientPhone: "+1234567890",
  appointmentDate: appointmentTime.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
  appointmentTime: appointmentTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
  scheduledTime: callTime.toISOString(),
  customCallTime: callTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
  status: "pending",
  createdAt: new Date().toISOString()
};

// Add to scheduled calls
const calls = JSON.parse(localStorage.getItem("scheduledVapiCalls") || "[]");
calls.push(testCall);
localStorage.setItem("scheduledVapiCalls", JSON.stringify(calls));

// Refresh page
location.reload();
```

**Result:** You'll see the countdown timer immediately showing 3 minutes!

### **Force Immediate Call (Testing Hack)**

```javascript
// Get the next scheduled call
const calls = JSON.parse(localStorage.getItem("scheduledVapiCalls"));
if (calls && calls.length > 0) {
  // Set call time to NOW
  calls[0].scheduledTime = new Date().toISOString();
  localStorage.setItem("scheduledVapiCalls", JSON.stringify(calls));
  location.reload();
}
```

**Result:** Timer will immediately show "🔴 AI CALLING NOW" and pulse!

## 📱 Countdown Timer Features

### **Display Formats**
- **> 1 day:** `2d 3h 45m 30s`
- **> 1 hour:** `3h 45m 30s`
- **> 1 minute:** `45m 30s`
- **< 1 minute:** `30s`
- **Call time:** `Calling now...`

### **Visual States**

#### **Normal State (> 5 minutes)**
```
┌────────────────────────────────────────┐
│ 📞 AI Pre-Screening Call Scheduled    │
│                              15m 30s   │ ← Big countdown
├────────────────────────────────────────┤
│ ▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │ ← Progress bar
├────────────────────────────────────────┤
│ Patient: John Doe                      │
│ Phone: +1234567890                     │
│ Appointment: 3:00 PM                   │
│ Call Time: 2:45 PM                     │
└────────────────────────────────────────┘
```

#### **Imminent State (< 5 minutes)**
```
┌────────────────────────────────────────┐
│ 📞 AI Pre-Screening Call Scheduled    │
│                              3m 15s    │ ← Orange color
├────────────────────────────────────────┤
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░░ │ ← Orange progress
├────────────────────────────────────────┤
│ ⚠️ Call starting soon!                 │
│ Make sure you're available to answer   │
└────────────────────────────────────────┘
```

#### **Calling State (0 minutes)**
```
┌────────────────────────────────────────┐
│ 📞 🔴 AI CALLING NOW                   │ ← PULSING
│                    Calling now...      │ ← Purple, animated
├────────────────────────────────────────┤
│ 📱 Call in progress!                   │
│ Please answer the phone at +1234567890 │
└────────────────────────────────────────┘
```

## 🐛 Debugging

### **Check if countdown timer appears:**

```javascript
// See all scheduled calls
JSON.parse(localStorage.getItem("scheduledVapiCalls") || "[]")
```

**Expected output:**
```json
[
  {
    "callId": "vapi_scheduled_123456",
    "appointmentId": "apt_789",
    "patientName": "John Doe",
    "scheduledTime": "2026-03-25T14:45:00.000Z",
    "status": "pending"
  }
]
```

### **No countdown showing?**

**Reason 1:** No pending calls
```javascript
// Check: Do you have any pending calls?
const calls = JSON.parse(localStorage.getItem("scheduledVapiCalls") || "[]");
const pending = calls.filter(c => c.status === "pending");
console.log(`Pending calls: ${pending.length}`);
```

**Reason 2:** Call is in the past
```javascript
// Check: Is call time in the future?
const calls = JSON.parse(localStorage.getItem("scheduledVapiCalls") || "[]");
calls.forEach(call => {
  const scheduledTime = new Date(call.scheduledTime);
  const diff = scheduledTime.getTime() - Date.now();
  console.log(`Call: ${call.patientName}`);
  console.log(`  Time: ${scheduledTime.toLocaleString()}`);
  console.log(`  Diff: ${Math.round(diff/1000/60)} minutes`);
  console.log(`  Status: ${call.status}`);
});
```

### **Countdown not updating?**

The countdown updates every **1 second**. If it's frozen:
1. Check browser console for errors
2. Try refreshing the page
3. Check if JavaScript is running (open console and type `1+1` - should show `2`)

## 🎨 Customization

### **Change countdown colors:**

Edit `/src/app/components/PreScreeningCallCountdown.tsx`:

```typescript
// Line ~45: Normal state (change from blue to green)
"border-green-500 bg-gradient-to-r from-green-50 to-teal-50"

// Line ~58: Imminent state (change from orange to red)
"bg-red-500"

// Line ~70: Calling state (change from purple to pink)
"border-pink-600 bg-gradient-to-r from-pink-500 to-rose-500"
```

### **Change when "imminent" warning shows:**

```typescript
// Line ~242: Currently 5 minutes
const isImminent = diff <= 5 * 60 * 1000;

// Change to 10 minutes:
const isImminent = diff <= 10 * 60 * 1000;
```

### **Change countdown format:**

```typescript
// Line ~85-96: Format the countdown string
if (days > 0) {
  countdownStr = `${days}d ${hours}h`; // Shorter format
} else if (hours > 0) {
  countdownStr = `${hours}h ${minutes}m`;
} else {
  countdownStr = `${minutes}:${seconds.toString().padStart(2, '0')}`; // Digital clock format
}
```

## 🔧 Integration with Scheduler

### **How it works:**

1. **VapiCallScheduler** runs in background (checks every 30 seconds)
2. **PreScreeningCallCountdown** shows visual countdown (updates every 1 second)
3. When scheduler detects it's time, it:
   - Changes status to `"calling"`
   - Executes the VAPI call
   - Updates localStorage
4. Countdown timer detects status change and shows "CALLING NOW"

### **Scheduler logs to watch:**

```
🔄 VAPI Call Scheduler initialized
⏰ Upcoming call for John Doe in 15 minutes
⏰ Upcoming call for John Doe in 14 minutes
...
⏰ Upcoming call for John Doe in 1 minutes
📞 Executing scheduled call for John Doe
🎭 Demo mode - simulating call execution
✅ Call completed successfully
```

## 📊 Status Flow

```
pending → calling → completed
   ↓         ↓          ↓
missed   failed   completed_demo
```

- **pending** - Scheduled, waiting for time
- **calling** - Currently executing call
- **completed** - Real VAPI call completed
- **completed_demo** - Demo mode (no API key)
- **failed** - Error occurred
- **missed** - Scheduled time passed, call wasn't executed

## 🎯 Production Checklist

### **Before going live:**

✅ **Add VAPI API key**
```javascript
// In VAPI Settings page
localStorage.setItem("vapiApiKey", "YOUR_REAL_API_KEY");
```

✅ **Test with real phone number**
```javascript
// Use actual patient phone
patientPhone: "+15551234567" // Include country code!
```

✅ **Configure assistant**
```javascript
// In vapiService.ts, use your actual assistant ID
assistantId: "your-real-assistant-id"
```

✅ **Monitor for errors**
```javascript
// Check scheduler logs
window.addEventListener('error', (e) => {
  console.error('Error:', e.message);
});
```

✅ **Set up error notifications**
- Email/SMS on failed calls
- Alert when calls are missed
- Dashboard warnings for configuration issues

## 🎉 Success Criteria

Your countdown timer is working if:

✅ Big timer appears at top of Dashboard  
✅ Countdown updates every second  
✅ Shows correct patient name and phone  
✅ Shows correct appointment time  
✅ Progress bar moves smoothly  
✅ Turns orange at 5 minutes  
✅ Turns purple and pulses at 0 minutes  
✅ Shows "Call in progress!" message  
✅ Debug section shows correct times  

## 🆘 Troubleshooting

### **"AI didn't call me"**

1. **Check scheduler is running:**
   ```javascript
   // Should see console logs every 30 seconds
   // Look for: "🔄 VAPI Call Scheduler initialized"
   ```

2. **Check API key:**
   ```javascript
   localStorage.getItem("vapiApiKey")
   // Should NOT be "YOUR_VAPI_API_KEY_HERE"
   ```

3. **Check call status:**
   ```javascript
   const calls = JSON.parse(localStorage.getItem("scheduledVapiCalls") || "[]");
   calls.forEach(c => console.log(c.status, c.error));
   ```

4. **Check time was reached:**
   ```javascript
   const call = JSON.parse(localStorage.getItem("scheduledVapiCalls"))[0];
   const scheduledTime = new Date(call.scheduledTime);
   const now = new Date();
   console.log("Scheduled:", scheduledTime);
   console.log("Now:", now);
   console.log("Diff (min):", (now - scheduledTime) / 60000);
   // Negative = future, Positive = past
   ```

5. **In demo mode?**
   - Without API key, calls are simulated
   - You'll see toast: "Demo: Would call [name]"
   - Status changes to `completed_demo`

### **Countdown shows wrong time**

```javascript
// Check stored time vs system time
const call = JSON.parse(localStorage.getItem("scheduledVapiCalls"))[0];
console.log("Stored time:", call.scheduledTime);
console.log("System time:", new Date().toISOString());
console.log("Timezone offset:", new Date().getTimezoneOffset());
```

### **Timer frozen/not updating**

1. Check React is rendering:
   ```javascript
   // Add to PreScreeningCallCountdown.tsx
   console.log("Countdown render", new Date().toISOString());
   ```

2. Check interval is running:
   ```javascript
   // Should see new log every second
   ```

3. Hard refresh page: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)

---

## 🚀 You're All Set!

The countdown timer is now live and will:
- ⏱️ Show real-time countdown to your pre-screening call
- 🎨 Change colors as call time approaches
- 📱 Pulse and alert when call starts
- 🔍 Provide debug info for testing
- ✅ Work seamlessly with the automatic scheduler

**Happy testing! 🎉**
