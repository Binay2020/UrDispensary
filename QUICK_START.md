# Quick Start - VAPI Custom Assistant Integration

## 🚀 Ready to Use in 3 Steps

### 1. Get VAPI Credentials
- Sign up at [https://vapi.ai](https://vapi.ai)
- Go to Settings → API Keys
- Copy your **Public Key** (pk_...)
- Copy your **Private Key** (sk_...)

### 2. Configure the App
- Navigate to **Dashboard → VAPI Settings**
- Paste your API keys
- Choose voice settings (default: ElevenLabs/paula)
- Click **Save**

### 3. Test It!
- Book an appointment
- Opt-in for AI pre-screening
- Click **Call Now (Test)** or **Schedule Call**
- Answer the call and experience the AI screening

## 🎯 What You Get

### Custom AI Assistant That:
✅ Calls patients 15 minutes before appointments
✅ Conducts personalized pre-screening conversations
✅ Extracts structured data automatically
✅ Provides summaries to doctors
✅ Creates unique assistants for each call

### No Setup Required:
❌ No assistant creation in VAPI dashboard
❌ No webhook configuration (for testing)
❌ No database setup (uses localStorage)
✅ Just add API keys and go!

## 📁 Key Files

```
/src/app/
├── services/
│   └── vapiService.ts              # Core VAPI integration
├── components/
│   ├── VapiCallManager.tsx         # Call UI with real-time updates
│   ├── VapiAssistantPreview.tsx    # View assistant config
│   └── README_CUSTOM_VAPI.md       # Full documentation
└── pages/
    └── VapiSettings.tsx            # Configuration page
```

## 🎮 Demo Mode vs Live Mode

### Demo Mode (Default)
- No API keys needed
- Simulated call flow
- Mock screening data
- Perfect for development

### Live Mode (With API Keys)
- Real VAPI calls
- Actual voice conversations
- Live data extraction
- Production-ready

## 🔧 Customization

### Change Voice
```typescript
// In VapiSettings page or vapiService.ts
voice: {
  provider: "11labs",  // or "playht", "deepgram", "azure"
  voiceId: "paula"     // any voice ID from your provider
}
```

### Modify Questions
```typescript
// Edit createCustomAssistantConfig() in vapiService.ts
content: `
  YOUR OBJECTIVES:
  1. Greet the patient
  2. YOUR CUSTOM QUESTIONS HERE
  3. Additional screening
`
```

### Add Custom Data Extraction
```typescript
// Add to functions array in createCustomAssistantConfig()
functions: [{
  name: "save_screening_data",
  parameters: {
    properties: {
      customField: {
        type: "string",
        description: "Your custom field"
      }
    }
  }
}]
```

## 🔒 Security Notes

⚠️ **Current Setup (Development/Demo)**
- API keys in localStorage
- Direct API calls from frontend
- **NOT production-ready**

✅ **Production Setup (Recommended)**
```
Frontend → Backend API → VAPI
```

See `/src/app/components/README_CUSTOM_VAPI.md` for production guide.

## 📊 Data Flow

```
1. Patient books appointment
2. Opts in for AI pre-screening
3. System creates custom assistant config
   ├─ Patient name
   ├─ Appointment details
   ├─ Practitioner info
   └─ Screening questions
4. VAPI calls patient
5. AI conducts conversation
6. Data extracted via function calling
7. Summary saved and sent to doctor
```

## 🎨 Features

- **Real-time Call Status**: See live updates during calls
- **Transcript Viewer**: Review conversation after completion
- **Data Extraction**: Automated screening data capture
- **Mode Toggle**: Switch between demo and live seamlessly
- **Visual Feedback**: Status badges, loading states, animations
- **Error Handling**: Graceful failure recovery

## 🧪 Testing Checklist

- [ ] Demo mode simulation works
- [ ] Can configure API keys
- [ ] Live mode call initiates
- [ ] Call connects successfully
- [ ] AI asks screening questions
- [ ] Data extracted correctly
- [ ] Transcript captured
- [ ] Summary displayed
- [ ] Can end call manually

## 📖 Documentation

- **Full Guide**: `/src/app/components/README_CUSTOM_VAPI.md`
- **Implementation**: `/VAPI_CUSTOM_IMPLEMENTATION_SUMMARY.md`
- **VAPI Docs**: [https://docs.vapi.ai](https://docs.vapi.ai)

## 🆘 Common Issues

### "VAPI not initialized"
→ Configure API keys in Settings

### Call doesn't start
→ Check VAPI account credits
→ Verify phone number format (+1234567890)

### No data extracted
→ Complete the full conversation
→ Check function schema in vapiService.ts

### Demo mode always showing
→ Ensure API keys are saved
→ Public key must not be placeholder

## 💡 Pro Tips

1. **Test with your own number first**
2. **Start in demo mode to understand flow**
3. **Review assistant config in Settings page**
4. **Check browser console for detailed logs**
5. **Use "Call Now" for immediate testing**

## 🚀 Next Steps

1. ✅ Test in demo mode
2. ✅ Configure real API keys
3. ✅ Test with your phone
4. ⏳ Set up backend (for production)
5. ⏳ Integrate with Salesforce
6. ⏳ Deploy to production

## 📞 Support

- **VAPI**: support@vapi.ai
- **VAPI Docs**: [docs.vapi.ai](https://docs.vapi.ai)
- **VAPI Discord**: [discord.gg/vapi](https://discord.gg/vapi)

---

**You're all set! 🎉**

Start by testing in demo mode, then add your API keys for real calls.
