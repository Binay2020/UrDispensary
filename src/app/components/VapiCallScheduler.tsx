import { useEffect, useState } from "react";
import { toast } from "sonner";
import { formatToE164, isValidE164 } from "../utils/phoneUtils";
import { checkAndProcessCompletedCalls } from "../services/callTranscriptProcessor";

/**
 * Background scheduler that monitors scheduled VAPI calls
 * and executes them at the appropriate time
 */
export function VapiCallScheduler() {
  const [isMonitoring, setIsMonitoring] = useState(false);

  useEffect(() => {
    console.log("🔄 VAPI Call Scheduler initialized");
    setIsMonitoring(true);

    // Check for scheduled calls every 30 seconds
    const intervalId = setInterval(() => {
      checkAndExecuteScheduledCalls();
    }, 30000); // 30 seconds

    // Also check immediately on mount
    checkAndExecuteScheduledCalls();

    // Check for completed calls that need transcript processing every 60 seconds
    const transcriptProcessorId = setInterval(() => {
      checkAndProcessCompletedCalls();
    }, 60000); // 60 seconds

    // Also check immediately on mount
    checkAndProcessCompletedCalls();

    return () => {
      clearInterval(intervalId);
      clearInterval(transcriptProcessorId);
      console.log("🛑 VAPI Call Scheduler stopped");
    };
  }, []);

  const checkAndExecuteScheduledCalls = async () => {
    try {
      const scheduledCallsStr = localStorage.getItem("scheduledVapiCalls");
      if (!scheduledCallsStr) return;

      const scheduledCalls = JSON.parse(scheduledCallsStr);
      const now = new Date();
      let callsUpdated = false;

      for (const call of scheduledCalls) {
        if (call.status !== "pending") continue;

        const scheduledTime = new Date(call.scheduledTime);
        const timeUntilCall = scheduledTime.getTime() - now.getTime();
        const minutesUntilCall = Math.round(timeUntilCall / 1000 / 60);

        // Log upcoming calls
        if (minutesUntilCall > 0 && minutesUntilCall <= 20) {
          console.log(`⏰ Upcoming call for ${call.patientName} in ${minutesUntilCall} minutes`);
        }

        // Execute if it's time (within 1 minute window)
        if (timeUntilCall <= 60000 && timeUntilCall >= -60000) {
          console.log(`📞 Executing scheduled call for ${call.patientName}`);
          
          // Update status to "calling"
          call.status = "calling";
          call.executedAt = now.toISOString();
          callsUpdated = true;

          // Execute the call
          await executeVapiCall(call);
        }

        // Mark as missed if it's more than 5 minutes past scheduled time
        if (timeUntilCall < -300000 && call.status === "pending") {
          console.log(`❌ Missed call window for ${call.patientName}`);
          call.status = "missed";
          call.missedAt = now.toISOString();
          callsUpdated = true;
        }
      }

      // Save updated calls if any changes
      if (callsUpdated) {
        localStorage.setItem("scheduledVapiCalls", JSON.stringify(scheduledCalls));
      }
    } catch (error) {
      console.error("Error checking scheduled calls:", error);
    }
  };

  const executeVapiCall = async (call: any) => {
    try {
      // Format phone number to E.164 format
      const formattedPhone = formatToE164(call.patientPhone);
      
      if (!formattedPhone || !isValidE164(formattedPhone)) {
        console.error("❌ Invalid phone number:", call.patientPhone);
        throw new Error(
          `Invalid phone number format: ${call.patientPhone}. ` +
          `Phone must be in format: +61412345678 or 0412 345 678`
        );
      }
      
      console.log(`📞 Phone formatted: ${call.patientPhone} → ${formattedPhone}`);
      
      // Check if we have API key
      if (!call.apiKey || call.apiKey === "YOUR_VAPI_API_KEY_HERE") {
        console.log("🎭 Demo mode - simulating call execution");
        toast.info(`Demo: Would call ${call.patientName} at ${formattedPhone}`, {
          duration: 5000,
        });
        
        // Update to completed in demo mode
        const scheduledCalls = JSON.parse(localStorage.getItem("scheduledVapiCalls") || "[]");
        const callIndex = scheduledCalls.findIndex((c: any) => c.callId === call.callId);
        if (callIndex !== -1) {
          scheduledCalls[callIndex].status = "completed_demo";
          scheduledCalls[callIndex].completedAt = new Date().toISOString();
          localStorage.setItem("scheduledVapiCalls", JSON.stringify(scheduledCalls));
        }
        return;
      }

      console.log(`📞 Initiating VAPI call to ${formattedPhone}`);
      
      // Make API request to VAPI
      const response = await fetch("https://api.vapi.ai/call/phone", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${call.apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          phoneNumberId: call.phoneNumberId || undefined,
          customer: {
            number: formattedPhone, // Use formatted E.164 number
            name: call.patientName,
          },
          assistant: call.assistantConfig,
          metadata: {
            appointmentId: call.appointmentId,
            patientName: call.patientName,
            appointmentDate: call.appointmentDate,
            appointmentTime: call.appointmentTime,
            practitionerName: call.practitionerName,
            primaryReason: call.primaryReason,
            scheduledCallId: call.callId,
          },
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("❌ VAPI API Error Response:", {
          status: response.status,
          statusText: response.statusText,
          errorData,
          formattedPhone,
          originalPhone: call.patientPhone
        });
        throw new Error(errorData.message || `API Error: ${response.status}`);
      }

      const result = await response.json();
      console.log("✅ VAPI call initiated successfully:", result);

      // Update call status
      const scheduledCalls = JSON.parse(localStorage.getItem("scheduledVapiCalls") || "[]");
      const callIndex = scheduledCalls.findIndex((c: any) => c.callId === call.callId);
      if (callIndex !== -1) {
        scheduledCalls[callIndex].status = "completed";
        scheduledCalls[callIndex].vapiCallId = result.id;
        scheduledCalls[callIndex].completedAt = new Date().toISOString();
        localStorage.setItem("scheduledVapiCalls", JSON.stringify(scheduledCalls));
      }

      toast.success(`AI calling ${call.patientName} at ${formattedPhone}!`, {
        duration: 8000,
      });

    } catch (error: any) {
      console.error("❌ Error executing VAPI call:", error);
      
      // Update call status to error
      const scheduledCalls = JSON.parse(localStorage.getItem("scheduledVapiCalls") || "[]");
      const callIndex = scheduledCalls.findIndex((c: any) => c.callId === call.callId);
      if (callIndex !== -1) {
        scheduledCalls[callIndex].status = "failed";
        scheduledCalls[callIndex].error = error.message;
        scheduledCalls[callIndex].failedAt = new Date().toISOString();
        localStorage.setItem("scheduledVapiCalls", JSON.stringify(scheduledCalls));
      }

      toast.error(`Failed to call ${call.patientName}: ${error.message}`, {
        duration: 8000,
      });
    }
  };

  // This component doesn't render anything visible
  return null;
}