# VAPI AI Integration Guide

## Overview

This application integrates VAPI (Voice AI Platform) to conduct automated pre-screening calls with patients before their medical consultations. The AI assistant calls patients 15 minutes before their scheduled appointment to verify information and collect health screening data.

## Features

### 1. Automated Pre-Screening Calls
- **Timing**: Calls are scheduled 15 minutes before each appointment
- **Voice**: Professional AI voice (ElevenLabs - Paula by default)
- **Conversational**: Natural, empathetic conversation flow

### 2. Screening Questions
The AI assistant collects:
- ✅ Age verification (18+ requirement)
- ✅ Known medication allergies
- ✅ Mental health history
- ✅ Additional concerns to discuss with doctor
- ✅ Appointment confirmation

### 3. Summary Generation
- Pre-screening data is formatted into a summary
- Summary is automatically posted to doctor's dashboard
- Integration ready for Salesforce sync

## Setup Instructions

### Step 1: Create VAPI Account
1. Go to [https://vapi.ai](https://vapi.ai)
2. Sign up for an account
3. Navigate to your dashboard

### Step 2: Create an Assistant
1. In VAPI dashboard, click "Create Assistant"
2. Configure the assistant with:
   - **Name**: "UR Dispensary Pre-Screening Assistant"
   - **Model**: GPT-4 (recommended for medical context)
   - **Voice Provider**: ElevenLabs
   - **Voice**: paula (professional female voice)
   - **System Prompt**: Use the prompt from `/src/app/services/vapiService.ts`

### Step 3: Get Your API Keys
1. In VAPI dashboard, go to Settings → API Keys
2. Copy your **Public Key** (starts with `pk_`)
3. Copy your **API Key** (starts with `sk_`)
4. Copy your **Assistant ID** (starts with `asst_`)

### Step 4: Configure the Application
1. Log in to the patient dashboard
2. Click "VAPI Settings" in the quick actions
3. Enter your VAPI credentials:
   - Public Key
   - API Key
   - Assistant ID
   - Voice Provider (default: 11labs)
   - Voice ID (default: paula)
4. Click "Save VAPI Settings"

## How It Works

### Patient Flow
1. Patient books an appointment
2. Patient opts in for AI pre-screening call
3. System schedules VAPI call for 15 minutes before appointment
4. At scheduled time, VAPI calls patient
5. AI conducts screening conversation
6. Screening data is saved and sent to doctor

### Doctor Flow
1. Doctor accesses Doctor Dashboard
2. Views list of upcoming appointments
3. Appointments with completed pre-screening show green checkmark
4. Click appointment to view full pre-screening summary
5. Review patient information before consultation

## File Structure

```
/src/app/
├── services/
│   └── vapiService.ts              # VAPI API integration
├── components/
│   ├── VapiCallManager.tsx         # Call management UI component
│   └── README_VAPI.md             # This file
└── pages/
    ├── VapiSettings.tsx            # VAPI configuration page
    ├── DoctorDashboard.tsx         # Doctor view with pre-screening data
    └── AppointmentConfirmation.tsx # Includes VapiCallManager
```

## API Functions

### `schedulePreScreeningCall(data: PreScreeningData)`
Schedules a VAPI call with patient details.

**Parameters:**
```typescript
{
  appointmentId: string;
  patientName: string;
  patientPhone: string;
  appointmentDate: string;
  appointmentTime: string;
  practitionerName: string;
  primaryReason: string;
}
```

**Returns:**
```typescript
{
  success: boolean;
  callId?: string;
  error?: string;
}
```

### `getCallStatus(callId: string)`
Retrieves the current status of a VAPI call.

### `getCallTranscript(callId: string)`
Fetches the call transcript and extracted screening data.

**Returns:**
```typescript
{
  transcript: string;
  screeningData: ScreeningAnswers;
}
```

### `formatPreScreeningSummary(screeningData: ScreeningAnswers)`
Formats screening data into a readable summary for doctors.

## Production Deployment

### Security Best Practices

⚠️ **Important**: The current implementation stores API keys in localStorage for demo purposes. In production:

1. **Never store API keys in frontend code**
2. **Use a backend server** to handle VAPI API calls
3. **Implement proper authentication** for API endpoints
4. **Store credentials in environment variables**

### Recommended Architecture

```
Frontend (React) → Backend API (Node.js/Python) → VAPI API
```

**Backend responsibilities:**
- Store VAPI API keys securely
- Handle VAPI API calls
- Validate requests from frontend
- Store screening data in database
- Sync with Salesforce

### Example Backend Endpoint

```javascript
// POST /api/schedule-pre-screening
app.post('/api/schedule-pre-screening', async (req, res) => {
  const { appointmentId, patientPhone, ... } = req.body;
  
  // Validate user session
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  // Call VAPI API with server-side API key
  const response = await fetch('https://api.vapi.ai/call', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.VAPI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      assistantId: process.env.VAPI_ASSISTANT_ID,
      phoneNumber: patientPhone,
      metadata: { appointmentId, ... }
    }),
  });
  
  const data = await response.json();
  
  // Save to database
  await db.saveVapiCall({
    appointmentId,
    vapiCallId: data.id,
    status: 'scheduled'
  });
  
  res.json({ success: true, callId: data.id });
});
```

## Customization

### Modify System Prompt
Edit the system prompt in `/src/app/services/vapiService.ts` → `createPreScreeningAssistant()` to customize:
- Conversation style
- Questions asked
- Information collected
- Call flow

### Change Voice
1. Go to VAPI Settings page
2. Select different voice provider:
   - ElevenLabs (recommended)
   - PlayHT
   - Deepgram
   - Azure
3. Choose voice ID from provider
4. Save settings

### Adjust Call Timing
Modify `calculateCallScheduleTime()` in `vapiService.ts` to change when calls are scheduled (default: 15 minutes before).

## Troubleshooting

### Call Not Being Scheduled
- Verify VAPI credentials are correct
- Check that Assistant ID is valid
- Ensure patient phone number is in correct format

### Call Failed
- Check VAPI account has sufficient credits
- Verify phone number is valid
- Check VAPI dashboard for error logs

### No Screening Data
- Confirm call was completed
- Check call transcript in VAPI dashboard
- Verify data extraction is working

## Support

For VAPI-specific issues:
- Documentation: [https://docs.vapi.ai](https://docs.vapi.ai)
- Support: support@vapi.ai
- Community: [VAPI Discord](https://discord.gg/vapi)

For this integration:
- Check the Doctor Dashboard for call status
- Review browser console for errors
- Verify localStorage data (`vapi_call_*` and `screening_*` keys)

## Demo Mode

The current implementation includes a demo/simulation mode that:
- Simulates the VAPI call flow without actual API calls
- Uses mock screening data
- Shows the complete user experience
- Demonstrates the doctor dashboard features

To test demo mode:
1. Book an appointment
2. Opt in for AI pre-screening
3. Click "Schedule Pre-Screening Call" on confirmation page
4. Watch the simulated call flow
5. View results in Doctor Dashboard

## Future Enhancements

Potential improvements:
- [ ] Real-time call status updates via webhooks
- [ ] SMS notifications to patients before calls
- [ ] Multi-language support
- [ ] Custom screening questions per condition
- [ ] Integration with Electronic Health Records (EHR)
- [ ] Call recording playback for doctors
- [ ] Patient callback scheduling if call fails
- [ ] Analytics dashboard for call success rates
