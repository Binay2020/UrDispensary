# VAPI Custom Assistant Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     UR Dispensary Application                    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  Patient UI  │    │  Doctor UI   │    │   Settings   │
│  Dashboard   │    │  Dashboard   │    │   (VAPI)     │
└──────────────┘    └──────────────┘    └──────────────┘
        │                     │                     │
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │  VapiCallManager │
                    │   (Component)    │
                    └──────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │   vapiService    │
                    │    (Service)     │
                    └──────────────────┘
                              │
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  VAPI Web    │    │  VAPI REST   │    │  Local       │
│  SDK Client  │    │  API         │    │  Storage     │
└──────────────┘    └──────────────┘    └──────────────┘
        │                     │                     
        │                     │                     
        └─────────────────────┘                     
                    │                               
                    ▼                               
            ┌───────────────┐                      
            │   VAPI Cloud  │                      
            │   Platform    │                      
            └───────────────┘                      
                    │                               
                    ▼                               
        ┌──────────────────────┐                  
        │   Patient's Phone    │                  
        │  (Voice Call)        │                  
        └──────────────────────┘                  
```

## Component Architecture

```
┌────────────────────────────────────────────────────────────────┐
│                        Frontend Layer                           │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │              VapiCallManager Component                    │ │
│  ├──────────────────────────────────────────────────────────┤ │
│  │  • Manages call lifecycle                                │ │
│  │  • Displays call status (idle → scheduled → in-progress  │ │
│  │    → completed)                                           │ │
│  │  • Shows real-time transcript                            │ │
│  │  • Displays extracted screening data                     │ │
│  │  • Handles user interactions (start call, end call)      │ │
│  └──────────────────────────────────────────────────────────┘ │
│                             │                                   │
│                             ▼                                   │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │              VapiSettings Component                       │ │
│  ├──────────────────────────────────────────────────────────┤ │
│  │  • API key configuration                                 │ │
│  │  • Voice settings (provider, voice ID)                   │ │
│  │  • Quick start guide                                     │ │
│  │  • Assistant configuration preview                       │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌────────────────────────────────────────────────────────────────┐
│                        Service Layer                            │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │                  vapiService.ts                           │ │
│  ├──────────────────────────────────────────────────────────┤ │
│  │                                                           │ │
│  │  createCustomAssistantConfig()                           │ │
│  │  ├─ Generate personalized system prompt                  │ │
│  │  ├─ Set voice configuration                              │ │
│  │  ├─ Define function schema for data extraction           │ │
│  │  └─ Return complete assistant config                     │ │
│  │                                                           │ │
│  │  initializeVapi()                                         │ │
│  │  └─ Initialize VAPI Web SDK client                       │ │
│  │                                                           │ │
│  │  startPreScreeningCall()                                  │ │
│  │  ├─ Create custom assistant config                       │ │
│  │  ├─ Start immediate call via Web SDK                     │ │
│  │  └─ Return call ID                                       │ │
│  │                                                           │ │
│  │  schedulePreScreeningCall()                               │ │
│  │  ├─ Create custom assistant config                       │ │
│  │  ├─ Call VAPI REST API to schedule                       │ │
│  │  └─ Return call ID                                       │ │
│  │                                                           │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌────────────────────────────────────────────────────────────────┐
│                      External Services                          │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────┐          ┌──────────────────┐           │
│  │  VAPI Web SDK    │          │  VAPI REST API   │           │
│  ├──────────────────┤          ├──────────────────┤           │
│  │  • Immediate     │          │  • Scheduled     │           │
│  │    calls         │          │    calls         │           │
│  │  • Event         │          │  • Metadata      │           │
│  │    listeners     │          │  • Webhooks      │           │
│  │  • Real-time     │          │  • Call mgmt     │           │
│  │    updates       │          │                  │           │
│  └──────────────────┘          └──────────────────┘           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow - Custom Assistant Creation

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. User Triggers Call                                           │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. VapiCallManager calls startPreScreeningCall()                │
│    └─ Passes patient data, appointment details                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. vapiService creates custom assistant config                  │
│                                                                  │
│    {                                                             │
│      name: "UR Dispensary Pre-Screening Assistant",            │
│      model: {                                                   │
│        provider: "openai",                                      │
│        model: "gpt-4",                                          │
│        messages: [{                                             │
│          role: "system",                                        │
│          content: "You are calling Sarah Johnson for her        │
│                    appointment with Dr. Chen at 2:00 PM..."     │
│        }]                                                       │
│      },                                                         │
│      voice: {                                                   │
│        provider: "11labs",                                      │
│        voiceId: "paula"                                         │
│      },                                                         │
│      firstMessage: "Hello Sarah! This is UR Dispensary...",    │
│      functions: [{                                              │
│        name: "save_screening_data",                             │
│        parameters: { /* screening schema */ }                   │
│      }]                                                         │
│    }                                                             │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. Send to VAPI                                                 │
│    • Immediate: vapi.start(assistantConfig)                     │
│    • Scheduled: POST /call/phone with assistantConfig           │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 5. VAPI processes                                               │
│    • Creates assistant instance                                 │
│    • Initiates phone call                                       │
│    • Returns call ID                                            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 6. Call Execution                                               │
│    • Patient's phone rings                                      │
│    • AI greets with personalized message                        │
│    • Conducts screening conversation                            │
│    • Calls save_screening_data function                         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 7. Data Extraction                                              │
│    • VAPI parses conversation                                   │
│    • Extracts structured data via function calling              │
│    • Returns screening answers                                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 8. Frontend Update                                              │
│    • Event listener receives function-call event                │
│    • Updates screeningData state                                │
│    • Displays results in UI                                     │
│    • Saves to localStorage                                      │
│    • Notifies doctor                                            │
└─────────────────────────────────────────────────────────────────┘
```

## Event Flow - Real-Time Updates

```
VAPI Cloud                 Frontend (VapiCallManager)
    │                              │
    │  ┌──────────────────────┐   │
    ├─►│   call-start event   │───┤
    │  └──────────────────────┘   │
    │                              ├─► setCallStatus("in-progress")
    │                              ├─► toast.info("Call in progress")
    │                              │
    │  ┌──────────────────────┐   │
    ├─►│  speech-start event  │───┤
    │  └──────────────────────┘   │
    │                              ├─► Show "AI speaking" indicator
    │                              │
    │  ┌──────────────────────┐   │
    ├─►│   message event      │───┤
    │  └──────────────────────┘   │
    │                              ├─► Append to transcript
    │                              ├─► Update UI in real-time
    │                              │
    │  ┌──────────────────────┐   │
    ├─►│ function-call event  │───┤
    │  └──────────────────────┘   │
    │                              ├─► Extract screening data
    │                              ├─► Save to localStorage
    │                              ├─► Update screeningData state
    │                              │
    │  ┌──────────────────────┐   │
    ├─►│   call-end event     │───┤
    │  └──────────────────────┘   │
    │                              ├─► setCallStatus("completed")
    │                              ├─► toast.success("Completed!")
    │                              ├─► Display results
    │                              │
```

## Storage Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     LocalStorage (Development)                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  vapiSettings                                                    │
│  ├─ publicKey                                                    │
│  ├─ apiKey                                                       │
│  ├─ voiceProvider                                                │
│  └─ voiceId                                                      │
│                                                                  │
│  vapi_call_{appointmentId}                                       │
│  ├─ callId                                                       │
│  ├─ status                                                       │
│  └─ scheduledAt                                                  │
│                                                                  │
│  screening_{appointmentId}                                       │
│  ├─ ageVerified                                                  │
│  ├─ age                                                          │
│  ├─ hasAllergies                                                 │
│  ├─ allergies[]                                                  │
│  ├─ mentalHealthHistory                                          │
│  ├─ mentalHealthDetails                                          │
│  ├─ additionalConcerns                                           │
│  └─ appointmentConfirmed                                         │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘

                            ⬇ ⬇ ⬇  PRODUCTION  ⬇ ⬇ ⬇

┌─────────────────────────────────────────────────────────────────┐
│                     Database (Production)                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  vapi_settings (system-wide)                                     │
│  ├─ id                                                           │
│  ├─ public_key (encrypted)                                       │
│  ├─ private_key (encrypted)                                      │
│  ├─ default_voice_provider                                       │
│  └─ default_voice_id                                             │
│                                                                  │
│  vapi_calls                                                      │
│  ├─ id                                                           │
│  ├─ appointment_id (FK)                                          │
│  ├─ vapi_call_id                                                 │
│  ├─ status                                                       │
│  ├─ scheduled_at                                                 │
│  ├─ started_at                                                   │
│  ├─ ended_at                                                     │
│  ├─ duration                                                     │
│  └─ transcript (JSON)                                            │
│                                                                  │
│  screening_data                                                  │
│  ├─ id                                                           │
│  ├─ appointment_id (FK)                                          │
│  ├─ vapi_call_id (FK)                                            │
│  ├─ age_verified                                                 │
│  ├─ age                                                          │
│  ├─ has_allergies                                                │
│  ├─ allergies (JSON)                                             │
│  ├─ mental_health_history                                        │
│  ├─ mental_health_details                                        │
│  ├─ additional_concerns                                          │
│  ├─ appointment_confirmed                                        │
│  ├─ created_at                                                   │
│  └─ salesforce_synced                                            │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Mode Comparison

```
┌──────────────────────────────────────────────────────────────────┐
│                          Demo Mode                                │
├──────────────────────────────────────────────────────────────────┤
│  ✓ No API keys required                                          │
│  ✓ Simulated call flow                                           │
│  ✓ Mock screening data                                           │
│  ✓ Instant testing                                               │
│  ✓ Safe for development                                          │
│  ✗ No real calls                                                 │
│  ✗ Predefined responses                                          │
└──────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│                          Live Mode                                │
├──────────────────────────────────────────────────────────────────┤
│  ✓ Real VAPI integration                                         │
│  ✓ Actual phone calls                                            │
│  ✓ Live AI conversations                                         │
│  ✓ Real data extraction                                          │
│  ✓ Production-ready                                              │
│  ⚠ Requires API keys                                             │
│  ⚠ Uses VAPI credits                                             │
│  ⚠ Needs phone number                                            │
└──────────────────────────────────────────────────────────────────┘
```

## Security Layers

```
┌─────────────────────────────────────────────────────────────────┐
│                    Current (Development)                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   Browser                                                        │
│      │                                                           │
│      ├─ localStorage (API keys)                                 │
│      │                                                           │
│      └─ Direct API calls to VAPI                                │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘

                            ⬇ ⬇ ⬇  UPGRADE  ⬇ ⬇ ⬇

┌─────────────────────────────────────────────────────────────────┐
│                   Production (Recommended)                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   Browser                                                        │
│      │                                                           │
│      ├─ No API keys stored                                      │
│      │                                                           │
│      └─ Authenticated requests to Backend                       │
│            │                                                     │
│            ▼                                                     │
│         Backend API                                              │
│            │                                                     │
│            ├─ Environment variables (API keys)                  │
│            ├─ User authentication                               │
│            ├─ Request validation                                │
│            │                                                     │
│            └─ Calls VAPI API                                    │
│                  │                                               │
│                  ▼                                               │
│               VAPI Cloud                                         │
│                  │                                               │
│                  └─ Webhooks back to Backend                    │
│                        │                                         │
│                        └─ Save to Database                      │
│                              │                                   │
│                              └─ Salesforce Integration          │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Scalability

```
┌────────────────────────────────────────────────────────────────┐
│  Single Patient Call                                           │
│  ├─ Custom assistant created                                   │
│  ├─ Personalized conversation                                  │
│  └─ Data extracted and saved                                   │
│                                                                 │
│  ⬇ ⬇ ⬇  Scales to...  ⬇ ⬇ ⬇                                  │
│                                                                 │
│  Multiple Concurrent Calls                                      │
│  ├─ Patient A → Custom Assistant A → Screening Data A         │
│  ├─ Patient B → Custom Assistant B → Screening Data B         │
│  ├─ Patient C → Custom Assistant C → Screening Data C         │
│  └─ ...                                                         │
│                                                                 │
│  Each assistant is unique and independent!                      │
└────────────────────────────────────────────────────────────────┘
```

## Key Advantages

1. **No Pre-Configuration**: Assistants created on-demand
2. **Personalization**: Each call uses patient-specific data
3. **Flexibility**: Modify behavior per call if needed
4. **Scalability**: No limit on assistant instances
5. **Version Control**: Config in code, easy to update
6. **Testing**: Demo mode for safe development
7. **Real-Time**: Live updates via event listeners
8. **Automated**: Data extraction via function calling

---

This architecture enables rapid development, easy testing, and seamless scaling for production deployment.
