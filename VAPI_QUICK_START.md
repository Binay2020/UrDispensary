# VAPI AI Pre-Screening Calls - Quick Start Guide

## 🚀 Getting AI Calls to Work

The VAPI AI pre-screening call system is **fully implemented** in the code. To make it work, you need to complete these 3 steps:

---

## ✅ Step 1: Get VAPI Account & API Keys (5 minutes)

### 1.1 Create VAPI Account
1. Go to **https://vapi.ai**
2. Click "Sign Up" or "Get Started"
3. Complete registration
4. Verify your email

### 1.2 Get Your API Keys
1. Log into VAPI Dashboard
2. Navigate to **Settings** → **API Keys**
3. Copy these two keys:
   - **Public Key** (starts with `pk_...`)
   - **Private Key** (starts with `sk_...`)

> 💡 **Keep these keys safe!** You'll need them in the next step.

---

## ✅ Step 2: Configure Keys in the Application (2 minutes)

### 2.1 Open VAPI Settings Page
1. Run the application
2. Register/login as a user
3. Navigate to: **Dashboard** → **VAPI Settings**
   - Or go directly to: `http://localhost:[port]/vapi-settings`

### 2.2 Enter Your Keys
1. Paste your **Public Key** in the "Public Key" field
2. Paste your **Private Key** in the "Private Key" field
3. (Optional) Choose voice settings:
   - Voice Provider: `11labs` (recommended)
   - Voice ID: `paula` (default)
4. Click **"Save VAPI Settings"**

✅ You should see: **"VAPI settings saved successfully!"**

---

## ✅ Step 3: Test the AI Calls (10 minutes)

### 3.1 Add Valid Phone Number
1. During registration OR in your profile, add a **real phone number**
2. **Format:** `+61412345678` (Australian format with country code)
   - Or `0412345678` (will be auto-converted to +61)
3. Make sure this is a number you can actually answer!

### 3.2 Book a Test Appointment
1. Go to **"Book Appointment"**
2. Fill in appointment details
3. **Make sure "Include AI Pre-Screening Call" is CHECKED** ✓
4. Choose call timing (e.g., "15 minutes before")
5. Complete booking

### 3.3 Check Call was Scheduled
On the confirmation page, you should see:
```
✓ AI Pre-Screening Call Scheduled
You will receive a call at +61412345678
Scheduled for: 15 minutes before appointment
Call ID: vapi_call_xxxxx
```

### 3.4 Receive the Call
- The call will be made automatically 15 minutes before your appointment
- OR for testing: Use the "Call Now (Test)" button (if enabled)
- Answer your phone!
- The AI will:
  1. Greet you by name
  2. Confirm appointment
  3. Ask age (must be 18+)
  4. Ask about allergies
  5. Ask about mental health
  6. Ask for additional concerns
  7. Thank you and end

### 3.5 Verify Data was Saved
1. Go to **Doctor Dashboard** (`/doctor-dashboard`)
2. Select the appointment
3. You should see "AI Pre-Screening Summary" with all collected data

---

## 📱 Phone Number Requirements

### ✅ Valid Formats
```
+61412345678     ← Best (with country code)
+61 4 1234 5678  ← Also works
0412345678       ← Works (auto-converted)
04 1234 5678     ← Works
```

### ❌ Invalid Formats
```
61412345678      ← Missing +
1234567890       ← Not Australian number
+1234567890      ← Wrong country code
```

---

## 🔧 Troubleshooting

### Problem: "VAPI settings not configured"
**Solution:** Go to `/vapi-settings` and enter your API keys

### Problem: "Invalid phone number"
**Solutions:**
- Update phone number in profile to Australian format (+61)
- Ensure no spaces or special characters
- Use format: +61412345678

### Problem: "Failed to schedule call"
**Check:**
1. API keys are correct in VAPI Settings
2. VAPI account is active (check dashboard)
3. Phone number is valid Australian number
4. Browser console for detailed errors (F12)
5. VAPI account has credits/active billing

### Problem: No call received
**Solutions:**
1. Verify phone number is correct
2. Check phone is not in Do Not Disturb mode
3. For testing, use "Call Now" instead of waiting
4. Check VAPI Dashboard → Call Logs for status
5. Try with a different phone number

### Problem: Shows "Demo Mode"
**Meaning:** Real API keys not configured
**Solution:** Enter valid VAPI keys in Settings page

---

## 💰 VAPI Pricing

VAPI charges per minute for calls:
- Typical pre-screening call: **5-7 minutes**
- Check current pricing: **https://vapi.ai/pricing**
- Set up billing in VAPI Dashboard
- Monitor usage in VAPI Dashboard

---

## 🎯 How It Works (Technical)

### When Appointment is Booked:
```
1. User books appointment with "AI call" enabled
2. User phone number validated (must be +61...)
3. API call made to VAPI: POST /call/phone
4. VAPI schedules call for specified time
5. Call ID returned and saved to localStorage
6. Confirmation shown to user
```

### When Call Time Arrives:
```
1. VAPI automatically initiates call at scheduled time
2. Patient's phone rings
3. AI assistant greets patient by name
4. Conducts screening questions
5. AI extracts structured data using function calling
6. Data saved to localStorage and shown in doctor dashboard
7. Call transcript available for review
```

### Data Flow:
```
Patient answers questions
  ↓
AI processes responses
  ↓
Function called: save_screening_data
  ↓
Data stored in localStorage with key: screening_{appointmentId}
  ↓
Doctor dashboard reads and displays data
```

---

## 📚 File Locations (For Developers)

### VAPI Integration Code:
- **Service Layer:** `/src/app/services/vapiService.ts`
- **Auto-Scheduler:** `/src/app/components/AutoScheduleVapiCall.tsx`
- **Call Manager:** `/src/app/components/VapiCallManager.tsx`
- **Settings Page:** `/src/app/pages/VapiSettings.tsx`
- **Confirmation:** `/src/app/pages/AppointmentConfirmation.tsx`

### Key Functions:
```typescript
// Schedule a call via VAPI API
schedulePreScreeningCall(data: PreScreeningData)

// Create custom AI assistant config
createCustomAssistantConfig(patientName, date, time, practitioner)

// Initialize VAPI client
initializeVapi(): Vapi

// Get call status
getCallStatus(callId): VapiCallResponse
```

---

## ✨ Features Implemented

✅ Custom AI assistant creation (no pre-config needed)  
✅ Automatic call scheduling via VAPI API  
✅ Phone number validation (Australian format)  
✅ Customizable call timing (10-120 minutes before)  
✅ Real-time data extraction during call  
✅ Structured screening data storage  
✅ Doctor dashboard integration  
✅ Call transcripts available  
✅ Retry functionality on errors  
✅ Demo mode for testing without API keys  
✅ Voice customization (11labs, PlayHT, etc.)  
✅ HIPAA-compliant call handling  
✅ Error handling and user feedback  

---

## 🔐 Security Notes

- API keys stored in browser localStorage (client-side)
- For production: Move keys to backend environment variables
- Never commit API keys to version control
- VAPI provides encrypted, HIPAA-compliant calls
- All patient data handled securely

---

## 📞 Support

### VAPI Documentation
- Main Docs: https://docs.vapi.ai
- API Reference: https://docs.vapi.ai/api-reference
- Support: support@vapi.ai

### Application Docs
- Full Setup Guide: `/VAPI_SETUP_GUIDE.md`
- Implementation Details: `/VAPI_CUSTOM_IMPLEMENTATION_SUMMARY.md`
- Appointment Features: `/APPOINTMENT_MANAGEMENT_FEATURES.md`

---

## ⚡ Quick Test Checklist

- [ ] VAPI account created
- [ ] API keys obtained from VAPI dashboard
- [ ] Keys entered in app `/vapi-settings`
- [ ] Settings saved successfully
- [ ] Valid phone number in profile (+61...)
- [ ] Test appointment booked
- [ ] "Include AI call" enabled
- [ ] Confirmation shows "Call Scheduled"
- [ ] Phone number is correct
- [ ] Call received and completed
- [ ] Data appears in doctor dashboard

---

## 🎉 Success!

Once you complete these steps, every appointment with "AI Pre-Screening Call" enabled will automatically:

1. ✅ Schedule a VAPI call
2. ✅ Call the patient at the specified time
3. ✅ Collect health screening data
4. ✅ Save data for doctor review
5. ✅ Display in doctor dashboard

**The system is ready to use!** 🚀

For production deployment, see the full setup guide: `/VAPI_SETUP_GUIDE.md`
