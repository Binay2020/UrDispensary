# Custom VAPI Assistant Integration Guide

## Overview

This application uses **custom VAPI assistants** created dynamically via the VAPI Web SDK and Private API. Unlike traditional VAPI integrations that rely on pre-configured assistant IDs, this implementation creates assistants on-the-fly with custom configurations tailored for each patient's pre-screening call.

## Architecture

### Dynamic Assistant Creation

The system creates a new assistant configuration for each call with:

- **Personalized context** (patient name, appointment details, practitioner)
- **Custom system prompts** with patient-specific information
- **Function calling** for automated data extraction
- **Configurable voice settings** (provider, voice ID)
- **Real-time transcription** and recording

### Key Components

```
/src/app/
├── services/
│   └── vapiService.ts              # Custom assistant creation & VAPI integration
├── components/
│   ├── VapiCallManager.tsx         # UI component with real-time call management
│   └── README_CUSTOM_VAPI.md       # This file
└── pages/
    └── VapiSettings.tsx            # Configuration page (no assistant ID needed!)
```

## Features

### 1. **Custom Assistant Configuration**

Each pre-screening call creates a unique assistant with:

```typescript
{
  name: "UR Dispensary Pre-Screening Assistant",
  model: {
    provider: "openai",
    model: "gpt-4",
    messages: [
      {
        role: "system",
        content: "Personalized system prompt with patient info..."
      }
    ]
  },
  voice: {
    provider: "11labs",
    voiceId: "paula"
  },
  functions: [
    {
      name: "save_screening_data",
      description: "Extract and save screening data",
      parameters: { ... }
    }
  ]
}
```

### 2. **Real-Time Event Handling**

The application listens to VAPI events:

- `call-start` - Call initiated
- `call-end` - Call completed
- `speech-start` / `speech-end` - Assistant speaking status
- `function-call` - Data extraction from conversation
- `message` - Real-time transcript updates
- `error` - Error handling

### 3. **Automated Data Extraction**

VAPI's function calling automatically extracts:

- ✓ Age verification (18+)
- ✓ Known allergies
- ✓ Mental health history
- ✓ Additional patient concerns
- ✓ Appointment confirmation

### 4. **Dual Mode Support**

- **Demo Mode**: Simulated calls for testing without API keys
- **Live Mode**: Real VAPI calls when API keys are configured

## Setup Instructions

### Step 1: Get VAPI API Keys

1. Sign up at [https://vapi.ai](https://vapi.ai)
2. Go to Dashboard → Settings → API Keys
3. Copy your **Public Key** (starts with `pk_`)
4. Copy your **Private API Key** (starts with `sk_`)

**Note**: No need to create an assistant in the VAPI dashboard! We create them dynamically.

### Step 2: Configure the Application

1. Navigate to **Dashboard → VAPI Settings**
2. Enter your credentials:
   - **Public Key**: For client-side call management
   - **API Key (Private)**: For server-side call scheduling
3. Configure voice settings:
   - **Voice Provider**: ElevenLabs (recommended), PlayHT, Deepgram, or Azure
   - **Voice ID**: e.g., "paula" for professional female voice
4. Click **Save VAPI Settings**

### Step 3: Test the Integration

1. Book an appointment
2. Opt-in for AI pre-screening
3. On the confirmation page:
   - **Demo Mode**: Click "Simulate Pre-Screening Call"
   - **Live Mode**: Click "Call Now (Test)" or "Schedule Call"

## How It Works

### Call Flow

```
1. Patient books appointment
2. Patient opts in for AI pre-screening
3. System creates custom assistant with patient details
4. Call is initiated (immediate or scheduled)
5. VAPI conducts conversation using custom assistant
6. AI extracts data via function calling
7. Screening summary saved and sent to doctor
8. Doctor reviews before appointment
```

### Custom Assistant Creation

```typescript
// From vapiService.ts
export const createCustomAssistantConfig = (
  patientName: string,
  appointmentDate: string,
  appointmentTime: string,
  practitionerName: string
) => {
  return {
    // Personalized system prompt with patient context
    model: {
      messages: [
        {
          role: "system",
          content: `You are calling ${patientName} about their appointment with ${practitionerName}...`
        }
      ]
    },
    // Custom first message
    firstMessage: `Hello ${patientName}! This is the UR Dispensary AI assistant...`,
    // Function for data extraction
    functions: [
      {
        name: "save_screening_data",
        parameters: { /* screening data schema */ }
      }
    ]
  };
};
```

### Starting a Call

```typescript
// Initialize VAPI client
const vapi = initializeVapi();

// Start call with custom assistant
const result = await startPreScreeningCall(
  {
    appointmentId,
    patientName,
    patientPhone,
    appointmentDate,
    appointmentTime,
    practitionerName,
    primaryReason
  },
  vapi
);
```

### Scheduling a Call for Later

```typescript
// Schedule call via VAPI API
const result = await schedulePreScreeningCall({
  appointmentId,
  patientName,
  patientPhone,
  appointmentDate,
  appointmentTime,
  practitionerName,
  primaryReason
});
```

## API Reference

### `createCustomAssistantConfig()`

Creates a custom VAPI assistant configuration.

**Parameters:**
- `patientName` (string): Patient's full name
- `appointmentDate` (string): Appointment date
- `appointmentTime` (string): Appointment time
- `practitionerName` (string): Doctor's name

**Returns:** Assistant configuration object

### `initializeVapi()`

Initializes the VAPI Web SDK client with public key.

**Returns:** Vapi client instance

### `startPreScreeningCall(data, vapi)`

Starts an immediate call with custom assistant.

**Parameters:**
- `data` (PreScreeningData): Call data
- `vapi` (Vapi): VAPI client instance

**Returns:** Promise with success status and call ID

### `schedulePreScreeningCall(data)`

Schedules a call for later via VAPI API.

**Parameters:**
- `data` (PreScreeningData): Call data

**Returns:** Promise with success status and call ID

## Customization

### Modify System Prompt

Edit the `createCustomAssistantConfig()` function in `/src/app/services/vapiService.ts`:

```typescript
content: `You are a friendly medical assistant...
YOUR CUSTOM INSTRUCTIONS HERE
...`
```

### Add Custom Questions

Update the system prompt to include additional screening questions:

```typescript
3. Collect the following information:
   a) Age verification
   b) Allergies
   c) Mental health history
   d) YOUR CUSTOM QUESTION HERE
```

### Change Voice

Update voice settings in VAPI Settings page or modify defaults:

```typescript
voice: {
  provider: "11labs",  // or "playht", "deepgram", "azure"
  voiceId: "paula"     // or any voice ID from your provider
}
```

### Modify Function Schema

Update the `save_screening_data` function parameters to extract additional data:

```typescript
functions: [
  {
    name: "save_screening_data",
    parameters: {
      properties: {
        // Add custom fields here
        customField: {
          type: "string",
          description: "Description for AI"
        }
      }
    }
  }
]
```

## Production Deployment

### Security Best Practices

⚠️ **CRITICAL**: Never store API keys in frontend code!

**Recommended Architecture:**

```
Frontend (React)
    ↓
Backend API (Node.js/Python)
    ↓
VAPI API
```

**Backend responsibilities:**
1. Store VAPI API keys securely (environment variables)
2. Handle VAPI API calls
3. Validate frontend requests
4. Store screening data in database
5. Integrate with Salesforce

### Example Backend Implementation

```javascript
// Node.js/Express backend
app.post('/api/schedule-vapi-call', async (req, res) => {
  // Validate user authentication
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  // Get data from request
  const { appointmentId, patientName, patientPhone, ... } = req.body;
  
  // Create custom assistant config
  const assistantConfig = createCustomAssistantConfig(...);
  
  // Call VAPI API with server-side key
  const response = await fetch('https://api.vapi.ai/call/phone', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.VAPI_PRIVATE_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      customer: {
        number: patientPhone,
        name: patientName,
      },
      assistant: assistantConfig,
      metadata: { appointmentId, ... }
    }),
  });
  
  const data = await response.json();
  
  // Save to database
  await db.vapiCalls.create({
    appointmentId,
    vapiCallId: data.id,
    status: 'scheduled'
  });
  
  res.json({ success: true, callId: data.id });
});
```

### Environment Variables

```bash
# .env file
VAPI_PUBLIC_KEY=pk_your_public_key
VAPI_PRIVATE_KEY=sk_your_private_key
DATABASE_URL=postgresql://...
SALESFORCE_API_KEY=...
```

### Webhook Integration

Set up webhooks to receive call status updates:

```javascript
app.post('/webhooks/vapi', async (req, res) => {
  const { type, call } = req.body;
  
  switch (type) {
    case 'call.started':
      await db.vapiCalls.update(call.id, { status: 'in-progress' });
      break;
      
    case 'call.ended':
      await db.vapiCalls.update(call.id, { status: 'completed' });
      
      // Extract screening data from function calls
      const screeningData = extractScreeningData(call);
      
      // Save to database
      await db.screeningData.create({
        appointmentId: call.metadata.appointmentId,
        data: screeningData
      });
      
      // Send to Salesforce
      await salesforce.createNote({
        appointmentId: call.metadata.appointmentId,
        summary: formatScreeningSummary(screeningData)
      });
      break;
      
    case 'call.failed':
      await db.vapiCalls.update(call.id, { status: 'failed' });
      // Notify admin
      break;
  }
  
  res.json({ success: true });
});
```

## Advantages of Custom Assistants

✅ **Personalization**: Each call is tailored to the patient
✅ **Flexibility**: Modify assistant behavior per call
✅ **No Setup**: No need to configure assistants in VAPI dashboard
✅ **Dynamic Content**: System prompts include real-time data
✅ **Version Control**: Assistant config in code, easy to update
✅ **A/B Testing**: Test different prompts and configurations
✅ **Scalability**: No limit on pre-configured assistants

## Troubleshooting

### "VAPI not initialized" Error

**Solution**: Configure VAPI API keys in Settings page

### Call Not Starting

**Causes**:
- Invalid public key
- Insufficient VAPI credits
- Invalid phone number format

**Solution**: 
1. Verify API keys in VAPI dashboard
2. Check account balance
3. Ensure phone number is in E.164 format (+1234567890)

### Function Not Called

**Causes**:
- Function schema incorrect
- AI didn't understand when to call function

**Solution**:
1. Verify function schema in `createCustomAssistantConfig()`
2. Update system prompt to be more explicit about calling function
3. Test with different phrasing

### No Transcript

**Causes**:
- Transcription not enabled
- Call too short

**Solution**:
1. Ensure `transcriber` config is set
2. Check call duration

## Support Resources

- **VAPI Documentation**: [https://docs.vapi.ai](https://docs.vapi.ai)
- **VAPI API Reference**: [https://docs.vapi.ai/api-reference](https://docs.vapi.ai/api-reference)
- **VAPI Discord**: [https://discord.gg/vapi](https://discord.gg/vapi)
- **VAPI Support**: support@vapi.ai

## Testing

### Demo Mode Testing

1. No API keys required
2. Click "Simulate Pre-Screening Call"
3. Watch simulated flow (scheduling → in-progress → completed)
4. Review mock screening data and transcript

### Live Mode Testing

1. Configure real VAPI API keys
2. Use your own phone number for testing
3. Click "Call Now (Test)" to test immediately
4. Answer the call and go through screening questions
5. Review extracted data and transcript

### Production Testing

1. Test with internal team members first
2. Use test phone numbers
3. Verify data extraction accuracy
4. Check Salesforce integration
5. Monitor call quality and duration
6. Gather feedback on conversation flow

## License

This integration is part of the UR Dispensary patient registration system.
