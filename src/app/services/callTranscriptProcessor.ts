/**
 * Call Transcript Processor Service
 * Handles processing of completed VAPI calls, fetching transcripts,
 * and updating appointment doctor's notes
 */

import { getCallTranscript, type ScreeningAnswers } from "./vapiService";

export interface ProcessedCallData {
  callId: string;
  appointmentId: string;
  transcript: string;
  screeningData: ScreeningAnswers;
  processedAt: string;
  formattedNotes: string;
}

/**
 * Format a comprehensive doctor's note from call transcript and screening data
 */
export const formatDoctorNotes = (
  transcript: string,
  screeningData: ScreeningAnswers,
  appointmentInfo: {
    patientName: string;
    appointmentDate: string;
    appointmentTime: string;
    practitionerName: string;
    primaryReason: string;
  }
): string => {
  const now = new Date();
  const formattedDate = now.toLocaleDateString("en-AU", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const formattedTime = now.toLocaleTimeString("en-AU", {
    hour: "2-digit",
    minute: "2-digit",
  });

  let notes = `╔════════════════════════════════════════════════════════════════╗
║          AI PRE-SCREENING CALL SUMMARY                         ║
╚════════════════════════════════════════════════════════════════╝

📅 Call Completed: ${formattedDate} at ${formattedTime}
👤 Patient: ${appointmentInfo.patientName}
🏥 Appointment: ${appointmentInfo.appointmentDate} at ${appointmentInfo.appointmentTime}
👨‍⚕️ Practitioner: ${appointmentInfo.practitionerName}
📝 Chief Complaint: ${appointmentInfo.primaryReason}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📋 KEY SCREENING INFORMATION

`;

  // Age Verification
  notes += `🎂 Age Verification\n`;
  notes += `   ${screeningData.ageVerified ? "✅" : "❌"} ${screeningData.ageVerified ? "Verified" : "NOT Verified"} - Patient is 18+\n`;
  if (screeningData.age) {
    notes += `   Reported Age: ${screeningData.age} years\n`;
  }
  notes += `\n`;

  // Allergies
  notes += `⚠️  Allergies\n`;
  if (screeningData.hasAllergies && screeningData.allergies && screeningData.allergies.length > 0) {
    notes += `   ⚠️ ALLERGIES REPORTED:\n`;
    screeningData.allergies.forEach((allergy) => {
      notes += `      • ${allergy}\n`;
    });
  } else {
    notes += `   ✅ No known allergies reported\n`;
  }
  notes += `\n`;

  // Mental Health
  notes += `🧠 Mental Health History\n`;
  if (screeningData.mentalHealthHistory) {
    notes += `   📌 Yes - Patient reported mental health concerns\n`;
    if (screeningData.mentalHealthDetails) {
      notes += `   Details: ${screeningData.mentalHealthDetails}\n`;
    }
  } else {
    notes += `   No mental health concerns reported\n`;
  }
  notes += `\n`;

  // Additional Concerns
  if (screeningData.additionalConcerns) {
    notes += `💬 Additional Concerns\n`;
    notes += `   ${screeningData.additionalConcerns}\n\n`;
  }

  // Appointment Confirmation
  notes += `✓ Appointment Status\n`;
  notes += `   ${screeningData.appointmentConfirmed ? "✅ CONFIRMED" : "❌ NOT CONFIRMED"} - Patient ${
    screeningData.appointmentConfirmed ? "confirmed attendance" : "did not confirm attendance"
  }\n\n`;

  notes += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📞 FULL CALL TRANSCRIPT

`;

  // Format transcript with proper line breaks and indentation
  const transcriptLines = transcript.split("\n");
  transcriptLines.forEach((line) => {
    if (line.trim().startsWith("AI Assistant:")) {
      notes += `\n🤖 ${line.trim()}\n`;
    } else if (line.trim().startsWith("Patient:")) {
      notes += `👤 ${line.trim()}\n`;
    } else if (line.trim()) {
      notes += `   ${line.trim()}\n`;
    }
  });

  notes += `\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📌 CLINICAL NOTES SECTION
(Doctor to complete during/after consultation)

`;

  return notes;
};

/**
 * Process a completed VAPI call and update appointment doctor's notes
 */
export const processCompletedCall = async (
  vapiCallId: string,
  scheduledCallData: any
): Promise<{ success: boolean; error?: string }> => {
  try {
    console.log(`🔄 Processing completed call: ${vapiCallId}`);

    // Fetch transcript from VAPI
    const transcriptData = await getCallTranscript(vapiCallId);
    
    if (!transcriptData) {
      console.error("Failed to fetch transcript");
      return { success: false, error: "Failed to fetch transcript" };
    }

    const { transcript, screeningData } = transcriptData;

    // Format doctor's notes
    const formattedNotes = formatDoctorNotes(transcript, screeningData, {
      patientName: scheduledCallData.patientName,
      appointmentDate: scheduledCallData.appointmentDate,
      appointmentTime: scheduledCallData.appointmentTime,
      practitionerName: scheduledCallData.practitionerName,
      primaryReason: scheduledCallData.primaryReason,
    });

    // Save to appointment notes
    const appointmentId = scheduledCallData.appointmentId;
    const notesKey = `notes_${appointmentId}`;
    
    // Get existing notes if any
    const existingNotes = localStorage.getItem(notesKey) || "";
    
    // Prepend the formatted transcript to existing notes
    const updatedNotes = formattedNotes + (existingNotes ? `\n\n${existingNotes}` : "");
    
    localStorage.setItem(notesKey, updatedNotes);

    // Store processed call data for reference
    const processedCallData: ProcessedCallData = {
      callId: vapiCallId,
      appointmentId,
      transcript,
      screeningData,
      processedAt: new Date().toISOString(),
      formattedNotes,
    };

    localStorage.setItem(`processed_call_${vapiCallId}`, JSON.stringify(processedCallData));

    // Also save screening data separately for backward compatibility
    localStorage.setItem(`screening_${appointmentId}`, JSON.stringify(screeningData));

    console.log(`✅ Call processed and notes updated for appointment ${appointmentId}`);

    return { success: true };
  } catch (error) {
    console.error("Error processing completed call:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

/**
 * Check for completed calls that need processing
 * This is called periodically by the scheduler
 */
export const checkAndProcessCompletedCalls = async (): Promise<void> => {
  try {
    const scheduledCallsStr = localStorage.getItem("scheduledVapiCalls");
    if (!scheduledCallsStr) return;

    const scheduledCalls = JSON.parse(scheduledCallsStr);
    let updated = false;

    for (const call of scheduledCalls) {
      // Only process calls that are completed but not yet processed
      if (
        (call.status === "completed" || call.status === "completed_demo") &&
        !call.transcriptProcessed &&
        call.vapiCallId
      ) {
        console.log(`📥 Found unprocessed completed call: ${call.callId}`);

        const result = await processCompletedCall(call.vapiCallId, call);

        if (result.success) {
          // Mark as processed
          call.transcriptProcessed = true;
          call.transcriptProcessedAt = new Date().toISOString();
          updated = true;
        }
      }
    }

    if (updated) {
      localStorage.setItem("scheduledVapiCalls", JSON.stringify(scheduledCalls));
    }
  } catch (error) {
    console.error("Error checking for completed calls:", error);
  }
};