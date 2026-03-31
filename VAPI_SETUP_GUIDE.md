# VAPI AI Pre-Screening Call Setup Guide

## Overview
This guide will help you set up VAPI AI-powered pre-screening calls for patient appointments at UR Dispensary.

## Prerequisites

### 1. VAPI Account
- Sign up at https://vapi.ai
- Get your API keys from the VAPI dashboard

### 2. Phone Number Requirements
- Patients must have valid Australian phone numbers (format: +61XXXXXXXXX)
- Phone numbers are collected during registration
- Format validation: Must start with +61 or 04

## Step-by-Step Setup

### Step 1: Get VAPI API Keys

1. Go to https://vapi.ai and create an account
2. Navigate to Dashboard → Settings → API Keys
3. Copy the following keys:
   - **Public Key** (starts with `pk_...`)
   - **Private Key** (starts with `sk_...`)

### Step 2: Configure VAPI in the Application

1. Log into the UR Dispensary application
2. Go to **Dashboard → VAPI Settings** (`/vapi-settings`)
3. Enter your VAPI keys:
   ```
   Public Key: pk_xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
   Private Key: sk_xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
   ```
4. Configure voice settings (optional):
   - **Voice Provider**: `11labs` (recommended) or `playht`
   - **Voice ID**: `paula` (default) or choose from VAPI dashboard
5. Click **Save Settings**

### Step 3: Configure Phone Number for Outbound Calls

#### Option A: Use VAPI's Phone Number (Recommended)
1. In VAPI Dashboard, go to **Phone Numbers**
2. Purchase a phone number or use the default
3. No additional configuration needed - VAPI handles outbound calls

#### Option B: Use Your Own Twilio Number
1. Set up Twilio account at https://twilio.com
2. Purchase a phone number
3. In VAPI Dashboard → Settings → Integrations:
   - Connect your Twilio account
   - Select your phone number
4. This number will be used for outbound calls

### Step 4: Test the Integration

1. **Create a Test Appointment:**
   - Navigate to **Book Appointment**
   - Fill in appointment details
   - **Important:** Use a REAL phone number you can answer
   - Enable "Include AI Pre-Screening Call"
   - Choose call timing (15-120 minutes before appointment)

2. **For Testing - Call Now:**
   - On the confirmation page, click **"Call Now (Test)"**
   - Answer your phone
   - The AI assistant will:
     - Greet you by name
     - Confirm appointment details
     - Ask age verification (must be 18+)
     - Ask about allergies
     - Ask about mental health history
     - Collect additional concerns
     - Confirm the appointment

3. **Verify the Call:**
   - Check that you received the call
   - Check that screening data was saved
   - Doctor dashboard should show pre-screening summary

### Step 5: Production Use

Once tested, appointments will automatically:
1. Schedule AI calls based on patient preferences (10-120 minutes before)
2. Call patients at the scheduled time
3. Collect and save screening data
4. Send summary to doctor dashboard
5. Save transcript for review

## Phone Number Format Requirements

### Australian Phone Numbers

**Valid Formats:**
```
+61412345678 (Preferred)
+61 4 1234 5678
04 1234 5678 (will be converted to +61)
```

**Invalid Formats:**
```
61412345678 (missing +)
0412345678 (missing country code)
+1234567890 (wrong country)
```

### Phone Number Validation

The system validates phone numbers automatically:
- Must be a valid Australian mobile number
- Automatically converts 04 to +61
- Shows error if format is invalid

## VAPI Call Flow

### 1. Call Scheduling
```
Patient books appointment
→ System validates phone number
→ VAPI call scheduled via API
→ Call ID stored in database
→ Confirmation shown to patient
```

### 2. Pre-Screening Call (15 min before appointment)
```
VAPI initiates call to patient
→ AI greets patient by name
→ Confirms appointment details
→ Conducts screening questions:
   - Age verification
   - Allergies
   - Mental health history
   - Additional concerns
→ Thanks patient and confirms appointment
→ Call ends
```

### 3. Data Collection
```
AI processes conversation
→ Extracts structured data
→ Saves to localStorage
→ Sends to doctor dashboard
→ Available for doctor review
```

## Troubleshooting

### Issue: "VAPI settings not configured"
**Solution:** Navigate to `/vapi-settings` and enter your API keys

### Issue: "Invalid phone number"
**Solution:** 
- Check phone number format (+61XXXXXXXXX)
- Update profile with correct number
- Ensure number can receive calls

### Issue: "Failed to schedule call"
**Solutions:**
1. Verify API keys are correct
2. Check VAPI dashboard for account status
3. Ensure phone number is valid
4. Check browser console for detailed errors
5. Verify VAPI account has sufficient credits

### Issue: Call not received
**Solutions:**
1. Check phone number is correct
2. Verify phone can receive calls (not in Do Not Disturb)
3. Check VAPI dashboard → Call Logs for call status
4. Ensure appointment time is in the future
5. Try "Call Now" test feature first

### Issue: "Demo Mode" showing
**Solution:** Real VAPI keys not configured. Go to VAPI Settings and enter valid keys.

## API Endpoints Used

### Schedule Call (POST)
```
https://api.vapi.ai/call/phone

Headers:
  Authorization: Bearer {YOUR_PRIVATE_KEY}
  Content-Type: application/json

Body:
{
  "phoneNumberId": null,
  "customer": {
    "number": "+61412345678",
    "name": "John Doe"
  },
  "assistant": {
    // Custom assistant configuration
    // See vapiService.ts for full config
  },
  "metadata": {
    "appointmentId": "APT-1234567890",
    "patientName": "John Doe",
    // ... other data
  }
}
```

### Get Call Status (GET)
```
https://api.vapi.ai/call/{callId}

Headers:
  Authorization: Bearer {YOUR_PRIVATE_KEY}
```

## Cost Considerations

### VAPI Pricing (as of 2024)
- Per-minute pricing for AI calls
- Typical pre-screening call: 5-7 minutes
- Check current pricing at https://vapi.ai/pricing

### Recommendations
- Test thoroughly with demo mode first
- Use production mode only after testing
- Monitor VAPI dashboard for usage
- Set up billing alerts in VAPI dashboard

## Security Best Practices

### API Key Storage
- ✅ **DO:** Store keys in localStorage (browser-side)
- ✅ **DO:** Use environment variables for production backend
- ❌ **DON'T:** Commit keys to version control
- ❌ **DON'T:** Share keys publicly

### Phone Number Privacy
- All calls are HIPAA-compliant via VAPI
- Call recordings encrypted
- Transcripts stored securely
- Patient data handled per privacy regulations

### Data Retention
- Screening data: Stored in localStorage
- Call transcripts: Available via VAPI API
- Recommend: Export to Salesforce for permanent storage
- Recommend: Implement data retention policy

## Production Deployment Checklist

- [ ] VAPI account created and verified
- [ ] API keys generated and secured
- [ ] Phone number configured for outbound calls
- [ ] Test calls completed successfully
- [ ] Phone number validation working
- [ ] Screening data saving correctly
- [ ] Doctor dashboard showing summaries
- [ ] Error handling tested
- [ ] Billing/credits configured in VAPI
- [ ] Privacy policy updated with AI call disclosure
- [ ] Patient consent forms updated
- [ ] Staff trained on reviewing pre-screening data

## Support Resources

### VAPI Documentation
- Main Docs: https://docs.vapi.ai
- API Reference: https://docs.vapi.ai/api-reference
- Assistants Guide: https://docs.vapi.ai/assistants

### UR Dispensary App
- VAPI Integration Code: `/src/app/services/vapiService.ts`
- Call Manager Component: `/src/app/components/VapiCallManager.tsx`
- Auto-Schedule Component: `/src/app/components/AutoScheduleVapiCall.tsx`
- Settings Page: `/src/app/pages/VapiSettings.tsx`

### Support Contacts
- VAPI Support: support@vapi.ai
- Technical Issues: Check browser console for errors
- Integration Help: See `/VAPI_CUSTOM_IMPLEMENTATION_SUMMARY.md`

## Advanced Configuration

### Custom AI Prompts
Edit `/src/app/services/vapiService.ts` → `createCustomAssistantConfig()`:
- Modify system prompt
- Adjust conversation flow
- Add custom questions
- Change voice settings

### Custom Call Timing
- Default: 15 minutes before appointment
- Configurable: 10-120 minutes before
- Set during appointment booking or rescheduling
- Edit `CustomCallScheduler` component for timing logic

### Function Calling (Data Extraction)
Structured data extraction configured in:
```typescript
functions: [
  {
    name: "save_screening_data",
    parameters: {
      // Schema for extracted data
      ageVerified: boolean,
      age: number,
      hasAllergies: boolean,
      // ... etc
    }
  }
]
```

## Testing Checklist

### Before Going Live

1. **Phone Number Testing**
   - [ ] Test with Australian mobile (+61)
   - [ ] Test with landline (if supported)
   - [ ] Test invalid formats show errors
   - [ ] Test phone number updates in profile

2. **Call Quality Testing**
   - [ ] AI greeting is clear and professional
   - [ ] Questions asked in logical order
   - [ ] AI understands various responses
   - [ ] Call duration is 5-7 minutes
   - [ ] Ending message is appropriate

3. **Data Collection Testing**
   - [ ] Age verification saved correctly
   - [ ] Allergies captured properly
   - [ ] Mental health data recorded
   - [ ] Additional concerns saved
   - [ ] Transcript available

4. **Integration Testing**
   - [ ] Appointment booking triggers call schedule
   - [ ] Call ID saved to appointment
   - [ ] Doctor dashboard shows screening data
   - [ ] Rescheduling updates call time
   - [ ] Call data persists after page refresh

5. **Error Handling Testing**
   - [ ] Invalid API keys show clear error
   - [ ] Invalid phone numbers rejected
   - [ ] Network errors handled gracefully
   - [ ] Retry functionality works
   - [ ] Demo mode fallback active

## Compliance & Legal

### Patient Consent
Before enabling AI calls, ensure:
- Patients are informed about AI pre-screening
- Consent is obtained (checkbox during booking)
- Privacy policy mentions AI call recordings
- Option to opt-out is available

### HIPAA Compliance (US) / Privacy Act (Australia)
- VAPI is HIPAA-compliant
- All data encrypted in transit and at rest
- Call recordings can be disabled if needed
- Patient data access controlled

### Call Recording Disclosure
Template disclosure (add to booking page):
```
"By scheduling this appointment, I consent to receive an automated 
AI pre-screening call which may be recorded for quality and medical 
record purposes. The call will ask health-related questions and the 
information will be shared with my healthcare provider."
```

---

## Quick Start Summary

1. **Get VAPI keys** → https://vapi.ai
2. **Configure in app** → `/vapi-settings`
3. **Test with real number** → Book appointment
4. **Verify call works** → Answer phone, complete screening
5. **Check doctor dashboard** → Review screening data
6. **Deploy to production** → Monitor and adjust

For detailed technical implementation, see `/VAPI_CUSTOM_IMPLEMENTATION_SUMMARY.md`
