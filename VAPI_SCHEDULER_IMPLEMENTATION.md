# VAPI AI Pre-Screening Call Scheduler Implementation

## ✅ Problem Fixed
**Issue:** AI pre-screening calls weren't being initiated at the scheduled time (15 minutes before appointments).

**Root Cause:** The `schedulePreScreeningCall()` function was calculating the scheduled time but not actually implementing any scheduling mechanism - it was trying to make immediate API calls.

## 🔧 Solution Implemented

### 1. **Background Call Scheduler** (`VapiCallScheduler.tsx`)
A React component that runs continuously in the background monitoring for scheduled calls.

**Features:**
- ✅ Checks every 30 seconds for pending calls
- ✅ Executes calls within 1-minute window of scheduled time
- ✅ Marks calls as "missed" if 5+ minutes past scheduled time
- ✅ Handles both demo mode (no API keys) and live mode (with API keys)
- ✅ Updates call status in localStorage automatically
- ✅ Shows toast notifications when calls are initiated

**States Tracked:**
- `pending` - Scheduled, waiting for execution time
- `calling` - Currently being executed
- `completed` - Successfully completed (real API call)
- `completed_demo` - Demo simulation completed
- `failed` - API call failed
- `missed` - Execution window missed

### 2. **Updated Schedule Function** (`vapiService.ts`)
Modified `schedulePreScreeningCall()` to store calls for later execution instead of immediate API calls.

**How it Works:**
```typescript
1. Calculate scheduled time (15 min before appointment)
2. Store call details in localStorage with status "pending"
3. Background scheduler picks it up
4. At scheduled time, scheduler makes VAPI API call
5. Updates status to "completed" or "failed"
```

**Storage Structure:**
```json
{
  "scheduledVapiCalls": [
    {
      "callId": "vapi_scheduled_1234567890",
      "patientName": "John Doe",
      "patientPhone": "+1234567890",
      "appointmentDate": "2026-03-25",
      "appointmentTime": "2:00 PM",
      "scheduledTime": "2026-03-25T13:45:00.000Z",
      "status": "pending",
      "apiKey": "...",
      "phoneNumberId": "...",
      "assistantConfig": {...}
    }
  ]
}
```

### 3. **Visual Monitor** (`ScheduledCallsMonitor.tsx`)
A dashboard component that shows all scheduled calls with real-time status updates.

**Features:**
- ✅ Auto-refreshes every 10 seconds
- ✅ Shows countdown timer ("in 15 min", "in 2h 30m")
- ✅ Color-coded status badges
- ✅ Only shows recent calls (last 24 hours)
- ✅ Animated pulse for active calls

### 4. **Integration Points**

**App.tsx:**
```tsx
<VapiCallScheduler /> // Runs in background
```

**Dashboard.tsx:**
```tsx
<ScheduledCallsMonitor /> // Visual display
```

**AutoScheduleVapiCall.tsx:**
- Shows formatted scheduled time in toast notification
- Stores scheduled time for reference

## 📊 Complete Call Flow

### When Appointment is Booked:
1. Patient books appointment with AI call enabled
2. `AutoScheduleVapiCall` component calls `schedulePreScreeningCall()`
3. Function calculates time (15 min before appointment)
4. Stores call details in `localStorage.scheduledVapiCalls[]`
5. Returns success with `callId` and `scheduledTime`
6. Toast shows: "✓ AI pre-screening call scheduled for Mar 25, 1:45 PM"

### Background Monitoring:
1. `VapiCallScheduler` checks every 30 seconds
2. Reads all calls from localStorage
3. For each pending call, calculates time until execution
4. Logs upcoming calls: "⏰ Upcoming call for John Doe in 15 minutes"

### Call Execution:
1. When current time is within 1 minute of scheduled time
2. Updates status to "calling"
3. Makes POST request to `https://api.vapi.ai/call/phone`
4. Includes patient phone, assistant config, metadata
5. On success: Updates status to "completed", stores VAPI call ID
6. On failure: Updates status to "failed", stores error message
7. Shows toast: "AI calling John Doe at +1234567890!"

### Demo Mode (No API Keys):
1. Still schedules call in localStorage
2. At scheduled time, shows demo toast notification
3. Updates status to "completed_demo"
4. No actual API call made

## 🎯 Key Features

### ✅ Persistent Scheduling
- Survives page refreshes
- Stored in localStorage
- Background scheduler always running

### ✅ VAPI Phone Number Integration
- Uses configured phone number ID from settings
- Falls back to VAPI default if not configured
- Shows dispensary's caller ID to patients

### ✅ Error Handling
- Invalid API key detection
- Network error handling
- Missed call detection
- Retry mechanism available

### ✅ User Experience
- Real-time countdown timers
- Visual status indicators
- Toast notifications
- Auto-refresh every 10 seconds

## 📱 Phone Number Integration

**VAPI Settings Page:**
```tsx
<input
  value={vapiPhoneNumber}
  onChange={(e) => setVapiPhoneNumber(e.target.value)}
  placeholder="Leave empty to use default VAPI number"
/>
```

**Saved in localStorage:**
```json
{
  "vapiSettings": {
    "publicKey": "...",
    "apiKey": "...",
    "phoneNumberId": "..." // Used for all calls
  }
}
```

**Used in API Request:**
```typescript
{
  phoneNumberId: phoneNumberId || undefined,
  customer: { number: patientPhone },
  assistant: assistantConfig
}
```

## 🔄 Testing the Scheduler

### Test with Demo Mode:
1. Don't configure VAPI API key (leave default)
2. Book appointment with AI call enabled
3. Set appointment time to current time + 16 minutes
4. Watch console logs for countdown
5. At 15 min before appointment, see demo toast

### Test with Real VAPI:
1. Configure VAPI Private API Key in settings
2. Add phone number to call
3. Book appointment
4. Wait for scheduled time
5. Receive real AI phone call!

### Manual Testing:
```javascript
// In browser console:
const calls = JSON.parse(localStorage.getItem("scheduledVapiCalls"));
console.log(calls);

// Force immediate execution (hack for testing):
calls[0].scheduledTime = new Date().toISOString();
localStorage.setItem("scheduledVapiCalls", JSON.stringify(calls));
// Wait 30 seconds for scheduler to pick it up
```

## 📝 Console Logging

The scheduler provides detailed logs:

```
🔄 VAPI Call Scheduler initialized
⏰ Upcoming call for Sarah Johnson in 15 minutes
⏰ Upcoming call for Sarah Johnson in 10 minutes
⏰ Upcoming call for Sarah Johnson in 5 minutes
⏰ Upcoming call for Sarah Johnson in 1 minutes
📞 Executing scheduled call for Sarah Johnson
📞 Initiating VAPI call to +1234567890
✅ VAPI call initiated successfully: {id: "...", status: "..."}
```

## 🚀 Production Deployment Notes

For production, consider:

1. **Server-Side Scheduler**: Move scheduler to backend with cron jobs
2. **Database Storage**: Replace localStorage with proper database
3. **Webhook Integration**: Use VAPI webhooks for call status updates
4. **Queue System**: Implement job queue (Redis, BullMQ) for reliability
5. **Monitoring**: Add logging service (Sentry, LogRocket) for debugging
6. **Timezone Handling**: Proper timezone conversion for appointments
7. **Retry Logic**: Automatic retry on failures with exponential backoff

## 📊 Current Limitations

- **Client-Side Only**: Scheduler only runs when browser tab is open
- **localStorage**: Not suitable for multi-device scenarios
- **No Webhooks**: Doesn't receive real-time updates from VAPI
- **Single User**: Designed for single-patient localStorage model

## ✨ Future Enhancements

1. **ServiceWorker**: Run scheduler even when tab is closed
2. **Push Notifications**: Remind patient before AI call
3. **Call Recording**: Auto-download call recordings
4. **Analytics**: Track call success rates, duration, outcomes
5. **Multi-Language**: Support for different languages
6. **SMS Backup**: Send SMS if call fails
7. **Calendar Integration**: Add to patient's calendar
8. **Salesforce Sync**: Auto-sync call results to Salesforce

## 🎉 Summary

The AI pre-screening call scheduler is now **fully functional**:

✅ Calls are scheduled 15 minutes before appointments  
✅ Background scheduler monitors and executes calls automatically  
✅ Real-time status tracking and visual dashboard  
✅ VAPI phone number integration  
✅ Works in both demo and live modes  
✅ Proper error handling and logging  
✅ Toast notifications for important events  
✅ Persistent across page refreshes  

**The scheduler will automatically call patients at the correct time!** 🎊
