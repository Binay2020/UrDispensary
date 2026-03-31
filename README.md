# UR Dispensary - Patient Registration & VAPI AI Integration

A comprehensive patient registration and consultation workflow application with **custom VAPI AI assistants** for automated pre-screening calls, **real-time calendar booking**, and **smart appointment scheduling**.

## 🌟 Features

### Patient Registration System
- Multi-step registration form (personal details, address, credentials, health objectives)
- **Real-time calendar** with doctor availability
- **Earliest available doctor** quick-booking
- **Custom AI call scheduling** - patients choose when to be called
- Comprehensive patient dashboard
- Doctor dashboard with pre-screening data review

### VAPI AI Integration (Custom Assistants)
- ✨ **Dynamic assistant creation** - No pre-configuration needed
- 📞 **Automated pre-screening calls** - Customizable timing (15-120 min before)
- 🤖 **Personalized conversations** - Custom prompts with patient details
- 📊 **Automated data extraction** - Via VAPI function calling
- 🔴 **Real-time updates** - Live call status and transcripts
- 🎯 **Dual mode support** - Demo mode + Live mode

### Enhanced Booking System (NEW!)
- 📅 **Interactive Calendar** - Visual date selection with real-time availability
- ⚡ **Earliest Available** - Find and book soonest slot across all doctors
- ⏰ **Custom AI Call Times** - Choose from 30, 45, 60, 90, or 120 minutes before
- 🎯 **Smart Filtering** - Only show available time slots
- 📱 **Mobile Responsive** - Touch-friendly interface
- 🔄 **Real-Time Sync** - Instant availability updates

## 🚀 Quick Start

### Prerequisites
- Modern web browser
- (Optional) VAPI account for live calls

### Installation
```bash
npm install
npm run dev
```

### VAPI Setup (Optional for Live Calls)

1. **Get VAPI Credentials**
   - Sign up at [https://vapi.ai](https://vapi.ai)
   - Navigate to Settings → API Keys
   - Copy Public Key and Private API Key

2. **Configure the Application**
   - Go to Dashboard → VAPI Settings
   - Enter your API keys
   - Choose voice settings
   - Save configuration

3. **Test It**
   - Book an appointment
   - Opt-in for AI pre-screening
   - Click "Call Now (Test)" or "Schedule Call"

> **Note**: Works in demo mode without API keys!

## 📁 Project Structure

```
/
├── src/app/
│   ├── services/
│   │   └── vapiService.ts              # Core VAPI integration
│   ├── components/
│   │   ├── VapiCallManager.tsx         # Call management UI
│   │   ├── VapiAssistantPreview.tsx    # Assistant config viewer
│   │   ├── VapiQuickStart.tsx          # Setup guide
│   │   ├── README_VAPI.md              # Original VAPI docs
│   │   └── README_CUSTOM_VAPI.md       # Custom assistant docs
│   └── pages/
│       ├── VapiSettings.tsx            # VAPI configuration
│       ├── DoctorDashboard.tsx         # Doctor view
│       ├── PatientDashboard.tsx        # Patient view
│       └── ...
├── QUICK_START.md                      # Quick reference guide
├── ARCHITECTURE.md                     # System architecture
├── VAPI_CUSTOM_IMPLEMENTATION_SUMMARY.md
└── README.md                           # This file
```

## 🎯 Key Innovation: Custom VAPI Assistants

Unlike traditional VAPI integrations that require pre-configured assistant IDs, this implementation creates custom assistants **dynamically** for each call:

### Before (Traditional)
```typescript
// Had to create assistant in VAPI dashboard first
fetch('https://api.vapi.ai/call', {
  body: JSON.stringify({
    assistantId: 'asst_123456', // Pre-configured
    phoneNumber: patientPhone
  })
});
```

### Now (Custom)
```typescript
// Create assistant on-the-fly with custom config
const assistantConfig = createCustomAssistantConfig(
  patientName,
  appointmentDate,
  appointmentTime,
  practitionerName
);

await vapi.start({
  ...assistantConfig,
  phoneNumber: patientPhone
});
```

## 🔧 Customization

### Change AI System Prompt
Edit `createCustomAssistantConfig()` in `/src/app/services/vapiService.ts`:

```typescript
content: `You are calling ${patientName}...
  YOUR CUSTOM INSTRUCTIONS HERE
  ...`
```

### Modify Screening Questions
Update the system prompt to add/remove questions:

```typescript
YOUR OBJECTIVES:
1. Greet the patient
2. Your custom questions
3. Additional screening
```

### Change Voice
Update in VAPI Settings or modify defaults:

```typescript
voice: {
  provider: "11labs",  // or "playht", "deepgram", "azure"
  voiceId: "paula"     // any voice ID
}
```

## 📊 Data Flow

```
1. Patient books appointment
   ↓
2. Opts in for AI pre-screening
   ↓
3. System creates custom assistant
   • Patient name: "Sarah Johnson"
   • Appointment: "March 25, 2:00 PM"
   • Practitioner: "Dr. Chen"
   • Questions: Age, allergies, mental health, etc.
   ↓
4. VAPI calls patient
   ↓
5. AI conducts personalized conversation
   ↓
6. Data extracted via function calling
   ↓
7. Summary saved and sent to doctor
   ↓
8. Doctor reviews before appointment
```

## 🎮 Demo Mode vs Live Mode

### Demo Mode (Default)
- ✓ No API keys required
- ✓ Simulated call flow
- ✓ Mock screening data
- ✓ Perfect for testing

### Live Mode (With API Keys)
- ✓ Real VAPI calls
- ✓ Actual voice conversations
- ✓ Live data extraction
- ⚠️ Requires VAPI credits

## 🔒 Security

### Current Setup (Development/Demo)
```
Browser → VAPI API
- API keys in localStorage
- Direct API calls
- For demonstration only
```

### Production Setup (Recommended)
```
Browser → Backend API → VAPI API
- API keys in environment variables
- User authentication
- Request validation
- Database storage
- Salesforce integration
```

See `/src/app/components/README_CUSTOM_VAPI.md` for production implementation guide.

## 📖 Documentation

- **Quick Start**: [`/QUICK_START.md`](/QUICK_START.md)
- **Architecture**: [`/ARCHITECTURE.md`](/ARCHITECTURE.md)
- **Enhanced Booking**: [`/ENHANCED_BOOKING_FEATURES.md`](/ENHANCED_BOOKING_FEATURES.md) - **NEW!**
- **Full VAPI Guide**: [`/src/app/components/README_CUSTOM_VAPI.md`](/src/app/components/README_CUSTOM_VAPI.md)
- **Implementation Summary**: [`/VAPI_CUSTOM_IMPLEMENTATION_SUMMARY.md`](/VAPI_CUSTOM_IMPLEMENTATION_SUMMARY.md)

## 📅 Enhanced Booking Features

### Real-Time Calendar
Interactive calendar showing doctor availability:
- **Visual Date Selection** - Click to select appointment date
- **Smart Filtering** - Only shows doctor's working days
- **Availability Status** - Real-time slot blocking
- **30-Min Intervals** - Granular scheduling
- **60-Day Window** - Book up to 2 months ahead

### Earliest Available Doctor
Quick-book feature to find soonest appointment:
- **Multi-Doctor Search** - Searches all practitioners
- **One-Click Booking** - Select and skip to confirmation
- **Alternative Options** - Shows next 3 earliest slots
- **Smart Sorting** - Absolute soonest first

### Custom AI Call Scheduling
Patients choose when to receive pre-screening call:
- **Standard Option** - 15 minutes before (default)
- **Custom Times** - 30, 45, 60, 90, or 120 minutes before
- **Opt-In/Opt-Out** - Full control over AI calls
- **Smart Warnings** - Alerts if call time too soon

**See [`/ENHANCED_BOOKING_FEATURES.md`](/ENHANCED_BOOKING_FEATURES.md) for complete details.**

## 🧪 Testing

### Test Demo Mode
```bash
1. npm run dev
2. Navigate to application
3. Book appointment
4. Click "Simulate Pre-Screening Call"
5. Review simulated flow
```

### Test Live Mode
```bash
1. Configure VAPI API keys in Settings
2. Book appointment with your phone number
3. Click "Call Now (Test)"
4. Answer the call
5. Complete screening questions
6. Review extracted data
```

## 🛠️ Technologies

- **Frontend**: React, TypeScript, Tailwind CSS
- **Routing**: React Router
- **AI Integration**: VAPI Web SDK (@vapi-ai/web)
- **UI Components**: Custom components + Radix UI
- **State Management**: React Hooks
- **Storage**: LocalStorage (dev), Database (production)

## 📦 Dependencies

### Key Packages
- `@vapi-ai/web`: ^2.5.2 - VAPI Web SDK
- `react-router`: ^7.13.0 - Routing
- `lucide-react`: ^0.487.0 - Icons
- `sonner`: ^2.0.3 - Toast notifications
- `@mui/material`: ^7.3.5 - Material UI components

All dependencies are pre-installed. No additional setup required.

## 🎨 Features Overview

### Patient Side
- Registration workflow
- Appointment booking
- Dashboard with appointments
- Opt-in for AI pre-screening
- View call summaries

### Doctor Side
- Dashboard with appointments
- Pre-screening data review
- Patient screening summaries
- Call transcripts
- Appointment management

### VAPI Integration
- Custom assistant creation
- Real-time call management
- Automated data extraction
- Live transcripts
- Demo/live mode toggle
- Configuration UI

## 🚀 Deployment

### Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
```

### Production Considerations
1. Set up backend API for VAPI calls
2. Implement user authentication
3. Configure secure database
4. Set up Salesforce integration
5. Configure webhooks
6. Monitor call analytics

See documentation for detailed production setup.

## 📞 Support

- **VAPI Documentation**: [https://docs.vapi.ai](https://docs.vapi.ai)
- **VAPI Support**: support@vapi.ai
- **VAPI Discord**: [https://discord.gg/vapi](https://discord.gg/vapi)

## 🎯 Next Steps

1. ✅ Test demo mode
2. ✅ Configure VAPI credentials
3. ✅ Test live calls
4. ⏳ Set up backend (production)
5. ⏳ Integrate with Salesforce
6. ⏳ Deploy to production

## 📝 License

This is a demonstration application for UR Dispensary patient registration and VAPI AI integration.

## 🙏 Acknowledgments

- VAPI AI for voice AI platform
- Material UI for component library
- Lucide for icon system

---

**Ready to get started?** Check out [`/QUICK_START.md`](/QUICK_START.md) for a 3-step setup guide!