# Call Transcript Processing Feature

## Overview
This feature automatically processes VAPI pre-screening call transcripts and adds formatted, comprehensive notes to the doctor's appointment notes for review.

## How It Works

### 1. Call Completion Detection
- The `VapiCallScheduler` component runs in the background and checks for completed calls every 60 seconds
- When a VAPI call completes, it's marked with status `completed` and stores the VAPI call ID

### 2. Transcript Fetching
The system fetches transcripts from VAPI in two ways:

**Real API Mode** (when VAPI API key is configured):
```typescript
// Fetches from VAPI API
const response = await fetch(`https://api.vapi.ai/call/${callId}`, {
  headers: {
    'Authorization': `Bearer ${apiKey}`,
  },
});
```

**Demo Mode** (when no API key configured):
- Returns mock transcript data for testing purposes
- Allows developers to test the feature without VAPI credentials

### 3. Transcript Processing
The `callTranscriptProcessor` service:
1. Fetches the call transcript and screening data
2. Formats it into a comprehensive doctor's note
3. Saves it to `localStorage` with key `notes_${appointmentId}`
4. Prepends it to any existing notes

### 4. Formatted Doctor's Notes

The formatted notes include:

```
╔════════════════════════════════════════════════════════════════╗
║          AI PRE-SCREENING CALL SUMMARY                         ║
╚════════════════════════════════════════════════════════════════╝

📅 Call Completed: [Date and Time]
👤 Patient: [Patient Name]
🏥 Appointment: [Appointment Date] at [Time]
👨‍⚕️ Practitioner: [Practitioner Name]
📝 Chief Complaint: [Reason for Visit]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📋 KEY SCREENING INFORMATION

🎂 Age Verification
   ✅ Verified - Patient is 18+
   Reported Age: 34 years

⚠️  Allergies
   ✅ No known allergies reported

🧠 Mental Health History
   📌 Yes - Patient reported mental health concerns
   Details: Anxiety - patient wants to discuss with doctor

💬 Additional Concerns
   Interested in treatment options

✓ Appointment Status
   ✅ CONFIRMED - Patient confirmed attendance

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📞 FULL CALL TRANSCRIPT

🤖 AI Assistant: Hello! This is the UR Dispensary AI assistant calling...
👤 Patient: Yes, I do.
...

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📌 CLINICAL NOTES SECTION
(Doctor to complete during/after consultation)

```

## Files Modified/Created

### New Files
1. **`/src/app/services/callTranscriptProcessor.ts`**
   - Main service for processing call transcripts
   - Functions:
     - `formatDoctorNotes()` - Formats transcript into readable doctor's notes
     - `processCompletedCall()` - Processes a completed call
     - `checkAndProcessCompletedCalls()` - Checks for unprocessed calls

### Modified Files
1. **`/src/app/services/vapiService.ts`**
   - Enhanced `getCallTranscript()` to fetch real transcripts from VAPI API
   - Added `formatTranscriptFromMessages()` to parse VAPI message format
   - Added `extractScreeningDataFromCall()` to extract structured data
   - Added `generateMockTranscript()` for demo mode

2. **`/src/app/components/VapiCallScheduler.tsx`**
   - Added transcript processor integration
   - Runs `checkAndProcessCompletedCalls()` every 60 seconds
   - Automatically processes transcripts after calls complete

3. **`/src/app/components/VapiCallManager.tsx`**
   - Enhanced `fetchTranscript()` to process and format doctor's notes
   - Calls `processCompletedCall()` when transcript is fetched
   - Improved error handling and logging

## Data Storage

### LocalStorage Keys
- `notes_${appointmentId}` - Doctor's notes with formatted transcript
- `screening_${appointmentId}` - Extracted screening data (JSON)
- `processed_call_${vapiCallId}` - Processed call metadata
- `scheduledVapiCalls` - Array of all scheduled calls with processing status

### Call Data Structure
```typescript
{
  callId: string;
  appointmentId: string;
  vapiCallId: string;
  status: "pending" | "calling" | "completed" | "completed_demo" | "failed" | "missed";
  transcriptProcessed: boolean;
  transcriptProcessedAt: string; // ISO date
  completedAt: string; // ISO date
  patientName: string;
  patientPhone: string;
  appointmentDate: string;
  appointmentTime: string;
  practitionerName: string;
  primaryReason: string;
  apiKey: string;
  phoneNumberId: string;
  assistantConfig: object;
}
```

## Integration with Doctor Dashboard

The formatted notes are automatically available in the Doctor Dashboard:
1. Doctor views appointment
2. Clicks on "Clinical Notes" section
3. Pre-screening summary is already loaded at the top
4. Doctor can add additional notes below

## Testing

### Demo Mode Testing
1. Book an appointment as a patient
2. Simulate a pre-screening call (Demo mode)
3. Call completes after ~8 seconds
4. Open Doctor Dashboard
5. Select the appointment
6. View Clinical Notes - transcript should be formatted there

### Production Testing (with Real VAPI API)
1. Configure VAPI API keys in Settings
2. Book an appointment
3. Schedule pre-screening call
4. Wait for scheduled time (15 min before appointment)
5. Call executes automatically
6. After call completes, transcript is fetched and processed
7. Doctor can view formatted notes in Dashboard

## Error Handling

The system handles several error scenarios:

1. **Failed to Fetch Transcript**
   - Falls back to mock data
   - Logs error to console
   - Marks call as needs retry

2. **Invalid Call Data**
   - Skips processing
   - Logs warning
   - Does not mark as processed

3. **Network Errors**
   - Retries on next check cycle
   - Does not overwrite existing notes

## Performance Considerations

- Transcript processing runs every 60 seconds (configurable)
- Only processes unprocessed completed calls
- Uses localStorage for caching to minimize API calls
- Processes calls asynchronously to avoid blocking UI

## Future Enhancements

1. **Real-time Processing**
   - Use VAPI webhooks instead of polling
   - Process immediately when call ends

2. **Enhanced Formatting**
   - Add doctor-specific formatting preferences
   - Include audio playback links
   - Add sentiment analysis

3. **Integration**
   - Push to Salesforce automatically
   - Send email notifications to doctors
   - Export to PDF format

4. **Analytics**
   - Track call completion rates
   - Monitor transcript quality
   - Identify common patient concerns

## Configuration

### VAPI Settings (in Settings page)
- **API Key**: Required for real API calls
- **Public Key**: Required for Web SDK
- **Phone Number ID**: Optional, for specific caller ID

### Environment Variables (Production)
```env
VAPI_API_KEY=sk_your_api_key_here
VAPI_PUBLIC_KEY=pk_your_public_key_here
VAPI_PHONE_NUMBER_ID=your_phone_number_id
```

## Troubleshooting

### Transcripts Not Appearing
1. Check console for errors
2. Verify call status is "completed"
3. Check `scheduledVapiCalls` in localStorage
4. Verify `transcriptProcessed` is true
5. Check `notes_${appointmentId}` in localStorage

### Processing Loop Not Running
1. Verify `VapiCallScheduler` component is mounted in App
2. Check browser console for interval logs
3. Verify localStorage is not blocked

### Mock Data Instead of Real Data
1. Verify VAPI API key is configured correctly
2. Check Settings page for API key status
3. Verify API key starts with "sk_" not "YOUR_VAPI_"

## API Reference

### processCompletedCall(vapiCallId, scheduledCallData)
Processes a completed VAPI call and updates appointment notes.

**Parameters:**
- `vapiCallId`: The VAPI call ID
- `scheduledCallData`: The scheduled call data object

**Returns:**
```typescript
Promise<{ success: boolean; error?: string }>
```

### formatDoctorNotes(transcript, screeningData, appointmentInfo)
Formats transcript and screening data into doctor's notes.

**Parameters:**
- `transcript`: Raw call transcript
- `screeningData`: Structured screening answers
- `appointmentInfo`: Appointment details

**Returns:**
```typescript
string // Formatted notes
```

### checkAndProcessCompletedCalls()
Checks for completed calls and processes unprocessed ones.

**Returns:**
```typescript
Promise<void>
```

## Security Considerations

1. **API Key Storage**: Currently stored in localStorage. In production, use secure backend storage.
2. **Transcript Data**: Contains PHI - ensure HIPAA compliance
3. **Phone Numbers**: Uses E.164 format validation
4. **Access Control**: Only doctors should access transcripts

## Compliance

- **HIPAA**: Ensure transcripts are encrypted at rest and in transit
- **Data Retention**: Implement retention policies for call data
- **Audit Trail**: Log all access to call transcripts
- **Consent**: Ensure patients consent to call recording
