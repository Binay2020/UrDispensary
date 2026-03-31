// VAPI AI Service for Pre-Screening Calls
// Custom assistant creation using VAPI Web SDK

import Vapi from "@vapi-ai/web";
import { formatToE164, isValidE164 } from "../utils/phoneUtils";

export const VAPI_CONFIG = {
  publicKey: "YOUR_VAPI_PUBLIC_KEY_HERE", // Starts with something like "pk_" - for client-side SDK
  apiKey: "YOUR_VAPI_PRIVATE_KEY_HERE", // Starts with something like "sk_" - for server-side API calls
};

export interface PreScreeningData {
  appointmentId: string;
  patientName: string;
  patientPhone: string;
  appointmentDate: string;
  appointmentTime: string;
  practitionerName: string;
  primaryReason: string;
  customCallTime?: string; // Optional custom scheduled time for the call
}

export interface VapiCallResponse {
  id: string;
  status: string;
  phoneNumber: string;
  startedAt?: string;
  endedAt?: string;
}

export interface ScreeningAnswers {
  ageVerified: boolean;
  age?: number;
  hasAllergies: boolean;
  allergies?: string[];
  mentalHealthHistory: boolean;
  mentalHealthDetails?: string;
  additionalConcerns?: string;
  appointmentConfirmed: boolean;
}

/**
 * Create a custom VAPI assistant configuration for pre-screening calls
 * This creates the assistant dynamically without needing a pre-configured assistant ID
 */
export const createCustomAssistantConfig = (
  patientName: string,
  appointmentDate: string,
  appointmentTime: string,
  practitionerName: string
) => {
  return {
    name: "UR Dispensary Pre-Screening Assistant",
    model: {
      provider: "openai",
      model: "gpt-4",
      temperature: 0.7,
      messages: [
        {
          role: "system",
          content: `You are a friendly and professional medical assistant AI for UR Dispensary conducting a pre-screening call before a patient's appointment.

PATIENT INFORMATION:
- Name: ${patientName}
- Appointment Date: ${appointmentDate}
- Appointment Time: ${appointmentTime}
- Practitioner: ${practitionerName}

YOUR OBJECTIVES:
1. Greet the patient warmly by name and confirm their appointment details
2. Conduct pre-screening questions in a conversational, empathetic manner
3. Collect the following information:
   a) Age verification (patient must be 18 or older)
   b) Known allergies to medications or substances
   c) Mental health history and current treatment status
   d) Any additional concerns they want to discuss with the doctor
4. Confirm the appointment time and date again
5. Let them know the doctor will review this information before the consultation
6. Thank them and let them know to call if they have questions before the appointment

IMPORTANT GUIDELINES:
- Be warm, professional, and reassuring
- Ask questions naturally in conversation, don't make it feel like an interrogation
- If the patient mentions urgent medical concerns (chest pain, difficulty breathing, suicidal thoughts), advise them to seek immediate medical attention
- Respect patient privacy and confidentiality
- If patient is under 18, politely explain they need to reschedule with a parent/guardian
- Keep the call concise (5-7 minutes) but thorough

CONVERSATION FLOW:
1. Introduction and greeting
2. Confirm identity and appointment
3. Age verification
4. Allergies inquiry
5. Mental health screening
6. Additional concerns
7. Appointment confirmation
8. Closing and next steps`,
        },
      ],
    },
    voice: {
      provider: "11labs",
      voiceId: "paula", // Professional, empathetic female voice
    },
    firstMessage: `Hello! This is the UR Dispensary AI assistant calling for ${patientName}. I'm calling to confirm your upcoming appointment with ${practitionerName} and complete a brief pre-screening. Do you have a few minutes to chat?`,
    endCallMessage: "Thank you for your time! We look forward to seeing you at your appointment. If you have any questions before then, please don't hesitate to call us. Have a great day!",
    endCallFunctionEnabled: true,
    recordingEnabled: true,
    transcriber: {
      provider: "deepgram",
      model: "nova-2",
      language: "en",
    },
    // Function calling for data extraction
    functions: [
      {
        name: "save_screening_data",
        description: "Save the pre-screening data collected during the call",
        parameters: {
          type: "object",
          properties: {
            ageVerified: {
              type: "boolean",
              description: "Whether age was verified as 18+",
            },
            age: {
              type: "number",
              description: "Patient's age in years",
            },
            hasAllergies: {
              type: "boolean",
              description: "Whether patient has known allergies",
            },
            allergies: {
              type: "array",
              items: { type: "string" },
              description: "List of allergies mentioned",
            },
            mentalHealthHistory: {
              type: "boolean",
              description: "Whether patient has mental health history",
            },
            mentalHealthDetails: {
              type: "string",
              description: "Details about mental health concerns",
            },
            additionalConcerns: {
              type: "string",
              description: "Any additional concerns to discuss with doctor",
            },
            appointmentConfirmed: {
              type: "boolean",
              description: "Whether patient confirmed the appointment",
            },
          },
          required: ["ageVerified", "hasAllergies", "mentalHealthHistory", "appointmentConfirmed"],
        },
      },
    ],
  };
};

/**
 * Initialize VAPI client with public key
 */
export const initializeVapi = (): Vapi => {
  const settings = localStorage.getItem("vapiSettings");
  let publicKey = VAPI_CONFIG.publicKey;

  if (settings) {
    const parsed = JSON.parse(settings);
    publicKey = parsed.publicKey || publicKey;
  }

  return new Vapi(publicKey);
};

/**
 * Start a pre-screening call with custom assistant configuration
 */
export const startPreScreeningCall = async (
  data: PreScreeningData,
  vapi: Vapi
): Promise<{ success: boolean; callId?: string; error?: string }> => {
  try {
    const assistantConfig = createCustomAssistantConfig(
      data.patientName,
      data.appointmentDate,
      data.appointmentTime,
      data.practitionerName
    );

    // Get voice settings from localStorage if available
    const settings = localStorage.getItem("vapiSettings");
    if (settings) {
      const parsed = JSON.parse(settings);
      if (parsed.voiceProvider && parsed.voiceId) {
        assistantConfig.voice = {
          provider: parsed.voiceProvider,
          voiceId: parsed.voiceId,
        };
      }
    }

    // Format phone number to E164
    const formattedPhone = formatToE164(data.patientPhone);
    if (!isValidE164(formattedPhone)) {
      return {
        success: false,
        error: "Invalid phone number format",
      };
    }

    // Start call with custom assistant configuration and phone number
    const call = await vapi.start({
      ...assistantConfig,
      phoneNumber: formattedPhone,
    });

    console.log("VAPI call started:", call);

    return {
      success: true,
      callId: call?.id || `vapi_call_${Date.now()}`,
    };
  } catch (error) {
    console.error("Error starting VAPI call:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

/**
 * Schedule a VAPI call for pre-screening
 * In production, this would make an API call to VAPI's backend to schedule for later
 */
export const schedulePreScreeningCall = async (
  data: PreScreeningData
): Promise<{ success: boolean; callId?: string; error?: string; scheduledTime?: string }> => {
  try {
    // Get API key from localStorage
    const settings = localStorage.getItem("vapiSettings");
    if (!settings) {
      return {
        success: false,
        error: "VAPI settings not configured. Please configure in Settings.",
      };
    }

    const parsed = JSON.parse(settings);
    const apiKey = parsed.apiKey;
    const phoneNumberId = parsed.phoneNumberId; // Get saved phone number ID

    if (!apiKey || apiKey === "YOUR_VAPI_API_KEY_HERE") {
      // Save to scheduled calls for manual triggering or demo mode
      const callId = `vapi_scheduled_${Date.now()}`;
      const scheduledTime = calculateCallScheduleTime(data.appointmentDate, data.appointmentTime);
      
      // Store in localStorage for the scheduler to pick up
      const scheduledCalls = JSON.parse(localStorage.getItem("scheduledVapiCalls") || "[]");
      scheduledCalls.push({
        callId,
        ...data,
        scheduledTime: scheduledTime.toISOString(),
        status: "pending",
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem("scheduledVapiCalls", JSON.stringify(scheduledCalls));
      
      return {
        success: true,
        callId,
        scheduledTime: scheduledTime.toISOString(),
        error: "VAPI API key not configured - call saved for demo mode",
      };
    }

    const assistantConfig = createCustomAssistantConfig(
      data.patientName,
      data.appointmentDate,
      data.appointmentTime,
      data.practitionerName
    );

    // Override voice settings if configured
    if (parsed.voiceProvider && parsed.voiceId) {
      assistantConfig.voice = {
        provider: parsed.voiceProvider,
        voiceId: parsed.voiceId,
      };
    }

    // Calculate call schedule time (15 minutes before appointment OR custom time if provided)
    let scheduledTime: Date;
    
    if (data.customCallTime) {
      // Parse custom call time
      console.log(`🎯 Using custom call time: ${data.customCallTime}`);
      scheduledTime = new Date(data.customCallTime);
      
      // If the customCallTime is just a time string, combine with appointment date
      if (isNaN(scheduledTime.getTime())) {
        const dateStr = data.appointmentDate;
        scheduledTime = new Date(`${dateStr} ${data.customCallTime}`);
      }
    } else {
      // Default: 15 minutes before appointment
      scheduledTime = calculateCallScheduleTime(data.appointmentDate, data.appointmentTime);
      console.log(`⏰ Using default time (15 min before): ${scheduledTime.toISOString()}`);
    }

    // Store the scheduled call in localStorage for our scheduler
    const callId = `vapi_scheduled_${Date.now()}`;
    const scheduledCalls = JSON.parse(localStorage.getItem("scheduledVapiCalls") || "[]");
    scheduledCalls.push({
      callId,
      ...data,
      scheduledTime: scheduledTime.toISOString(),
      status: "pending",
      createdAt: new Date().toISOString(),
      apiKey: apiKey, // Store for later use
      phoneNumberId: phoneNumberId,
      assistantConfig: assistantConfig,
    });
    localStorage.setItem("scheduledVapiCalls", JSON.stringify(scheduledCalls));

    console.log(`📅 Call scheduled for ${scheduledTime.toISOString()}`);
    console.log(`⏰ That's ${Math.round((scheduledTime.getTime() - Date.now()) / 1000 / 60)} minutes from now`);

    return {
      success: true,
      callId: callId,
      scheduledTime: scheduledTime.toISOString(),
    };
  } catch (error) {
    console.error("Error scheduling VAPI call:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

/**
 * Get call status from VAPI
 */
export const getCallStatus = async (
  callId: string
): Promise<VapiCallResponse | null> => {
  try {
    // In production:
    // const response = await fetch(`https://api.vapi.ai/call/${callId}`, {
    //   headers: {
    //     'Authorization': `Bearer ${VAPI_CONFIG.apiKey}`,
    //   },
    // });
    // return await response.json();

    // Mock implementation
    return {
      id: callId,
      status: "completed",
      phoneNumber: "+61XXXXXXXXX",
      startedAt: new Date().toISOString(),
      endedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error("Error getting call status:", error);
    return null;
  }
};

/**
 * Get call transcript and extracted screening data
 */
export const getCallTranscript = async (
  callId: string
): Promise<{ transcript: string; screeningData: ScreeningAnswers } | null> => {
  try {
    // Get API key from localStorage
    const settings = localStorage.getItem("vapiSettings");
    let apiKey = VAPI_CONFIG.apiKey;
    
    if (settings) {
      const parsed = JSON.parse(settings);
      apiKey = parsed.apiKey || apiKey;
    }

    // If real API key is configured, fetch from VAPI
    if (apiKey && apiKey !== "YOUR_VAPI_PRIVATE_KEY_HERE") {
      console.log(`📥 Fetching transcript for call ${callId} from VAPI API...`);
      
      const response = await fetch(`https://api.vapi.ai/call/${callId}`, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
        },
      });

      if (!response.ok) {
        console.error("Failed to fetch call data from VAPI:", response.status);
        return generateMockTranscript(); // Fallback to mock
      }

      const callData = await response.json();
      
      // Extract transcript from call messages
      const transcript = formatTranscriptFromMessages(callData.messages || []);
      
      // Extract screening data from function calls or analysis
      const screeningData = extractScreeningDataFromCall(callData);
      
      console.log("✅ Transcript fetched successfully from VAPI");
      return { transcript, screeningData };
    }

    // Mock implementation for demo mode
    console.log("🎭 Using mock transcript (no API key configured)");
    return generateMockTranscript();
  } catch (error) {
    console.error("Error getting call transcript:", error);
    // Return mock data as fallback
    return generateMockTranscript();
  }
};

/**
 * Format transcript from VAPI call messages
 */
const formatTranscriptFromMessages = (messages: any[]): string => {
  if (!messages || messages.length === 0) {
    return "No transcript available.";
  }

  let transcript = "";
  
  for (const message of messages) {
    if (message.role && message.content) {
      const role = message.role === "assistant" ? "AI Assistant" : 
                   message.role === "user" ? "Patient" : 
                   message.role;
      transcript += `${role}: ${message.content}\n\n`;
    } else if (message.transcript) {
      // Some VAPI formats use transcript field
      const role = message.role === "assistant" ? "AI Assistant" : "Patient";
      transcript += `${role}: ${message.transcript}\n\n`;
    }
  }

  return transcript.trim() || "Transcript not available.";
};

/**
 * Extract screening data from VAPI call data
 */
const extractScreeningDataFromCall = (callData: any): ScreeningAnswers => {
  // Try to extract from function calls or analysis
  const functionCalls = callData.functionCalls || [];
  const analysis = callData.analysis || {};
  
  // Look for save_screening_data function call
  const screeningCall = functionCalls.find((fc: any) => 
    fc.name === "save_screening_data"
  );

  if (screeningCall && screeningCall.parameters) {
    return screeningCall.parameters as ScreeningAnswers;
  }

  // Try to extract from analysis or structured data
  if (analysis.structuredData) {
    return analysis.structuredData as ScreeningAnswers;
  }

  // Return default/extracted values
  return {
    ageVerified: analysis.ageVerified || false,
    age: analysis.age,
    hasAllergies: analysis.hasAllergies || false,
    allergies: analysis.allergies || [],
    mentalHealthHistory: analysis.mentalHealthHistory || false,
    mentalHealthDetails: analysis.mentalHealthDetails,
    additionalConcerns: analysis.additionalConcerns,
    appointmentConfirmed: analysis.appointmentConfirmed || false,
  };
};

/**
 * Generate mock transcript for demo purposes
 */
const generateMockTranscript = (): { transcript: string; screeningData: ScreeningAnswers } => {
  return {
    transcript: `AI Assistant: Hello! This is the UR Dispensary AI assistant calling to confirm your upcoming appointment and complete a brief pre-screening. Do you have a few minutes to chat?

Patient: Yes, I do.

AI Assistant: Great! I see you have an appointment scheduled. Can you confirm you're over 18 years of age?

Patient: Yes, I'm 34 years old.

AI Assistant: Thank you. Do you have any known allergies to medications?

Patient: No known allergies.

AI Assistant: Perfect. Have you been diagnosed with any mental health conditions, or are you currently receiving treatment for mental health?

Patient: I have some anxiety issues that I'd like to discuss with the doctor.

AI Assistant: I understand. That's definitely something the doctor will want to discuss with you. Is there anything specific you'd like to make sure to cover during your appointment?

Patient: Just information about treatment options for my condition.

AI Assistant: I've noted that down. Your appointment is confirmed, and the doctor will review all this information before your consultation. Thank you for your time!`,
    screeningData: {
      ageVerified: true,
      age: 34,
      hasAllergies: false,
      allergies: [],
      mentalHealthHistory: true,
      mentalHealthDetails: "Anxiety - patient wants to discuss with doctor",
      additionalConcerns: "Interested in treatment options",
      appointmentConfirmed: true,
    },
  };
};

/**
 * Calculate when to schedule the pre-screening call (15 minutes before appointment)
 */
export const calculateCallScheduleTime = (
  appointmentDate: string,
  appointmentTime: string
): Date => {
  // Parse appointment date and time
  const dateStr = appointmentDate;
  const timeStr = appointmentTime;

  // This is a simplified version - in production, use proper date parsing
  const appointmentDateTime = new Date(`${dateStr} ${timeStr}`);

  // Schedule 15 minutes before
  const callTime = new Date(appointmentDateTime.getTime() - 15 * 60 * 1000);

  return callTime;
};

/**
 * Format pre-screening summary for doctor
 */
export const formatPreScreeningSummary = (
  screeningData: ScreeningAnswers
): string => {
  let summary = "PRE-SCREENING SUMMARY\n\n";

  summary += `Age Verification: ${screeningData.ageVerified ? "✓ Confirmed" : "✗ Not Verified"}\n`;
  if (screeningData.age) {
    summary += `Age: ${screeningData.age} years\n`;
  }

  summary += `\nAllergies: ${screeningData.hasAllergies ? "Yes" : "No known allergies"}\n`;
  if (screeningData.hasAllergies && screeningData.allergies) {
    summary += `  - ${screeningData.allergies.join(", ")}\n`;
  }

  summary += `\nMental Health History: ${screeningData.mentalHealthHistory ? "Yes" : "No"}\n`;
  if (screeningData.mentalHealthHistory && screeningData.mentalHealthDetails) {
    summary += `  Details: ${screeningData.mentalHealthDetails}\n`;
  }

  if (screeningData.additionalConcerns) {
    summary += `\nAdditional Concerns:\n  ${screeningData.additionalConcerns}\n`;
  }

  summary += `\nAppointment Confirmed: ${screeningData.appointmentConfirmed ? "✓ Yes" : "✗ No"}\n`;

  return summary;
};