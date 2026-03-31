/**
 * Update or reschedule a VAPI call when an appointment is rescheduled
 */
export const rescheduleVapiCall = (
  appointmentId: string,
  newAppointmentDate: string,
  newAppointmentTime: string,
  newCustomCallTime?: string
): void => {
  try {
    // Get existing scheduled calls
    const scheduledCallsStr = localStorage.getItem("scheduledVapiCalls");
    if (!scheduledCallsStr) {
      console.log("No scheduled calls found");
      return;
    }

    const scheduledCalls = JSON.parse(scheduledCallsStr);
    
    // Find the call for this appointment
    const callIndex = scheduledCalls.findIndex(
      (call: any) => call.appointmentId === appointmentId
    );

    if (callIndex === -1) {
      console.log(`No scheduled call found for appointment ${appointmentId}`);
      return;
    }

    // Calculate new scheduled time
    let newScheduledTime: Date;

    if (newCustomCallTime) {
      // Use custom time if provided
      console.log(`🎯 Rescheduling with custom time: ${newCustomCallTime}`);
      newScheduledTime = new Date(newCustomCallTime);
      
      // If just a time string, combine with date
      if (isNaN(newScheduledTime.getTime())) {
        newScheduledTime = new Date(`${newAppointmentDate} ${newCustomCallTime}`);
      }
    } else {
      // Default: 15 minutes before appointment
      const appointmentDateTime = new Date(`${newAppointmentDate} ${newAppointmentTime}`);
      newScheduledTime = new Date(appointmentDateTime.getTime() - 15 * 60 * 1000);
      console.log(`⏰ Rescheduling to 15 min before: ${newScheduledTime.toISOString()}`);
    }

    // Update the scheduled call
    const oldCall = scheduledCalls[callIndex];
    scheduledCalls[callIndex] = {
      ...oldCall,
      appointmentDate: newAppointmentDate,
      appointmentTime: newAppointmentTime,
      scheduledTime: newScheduledTime.toISOString(),
      customCallTime: newCustomCallTime,
      status: "pending", // Reset to pending
      rescheduledAt: new Date().toISOString(),
      rescheduledFrom: oldCall.scheduledTime, // Keep track of old time
    };

    // Save updated calls
    localStorage.setItem("scheduledVapiCalls", JSON.stringify(scheduledCalls));

    console.log(`✅ Call rescheduled from ${oldCall.scheduledTime} to ${newScheduledTime.toISOString()}`);

    // Also update the individual call storage
    const callInfoStr = localStorage.getItem(`vapi_call_${appointmentId}`);
    if (callInfoStr) {
      const callInfo = JSON.parse(callInfoStr);
      callInfo.scheduledTime = newScheduledTime.toISOString();
      callInfo.customCallTime = newCustomCallTime || null;
      callInfo.status = "scheduled";
      callInfo.rescheduledAt = new Date().toISOString();
      localStorage.setItem(`vapi_call_${appointmentId}`, JSON.stringify(callInfo));
    }

  } catch (error) {
    console.error("Error rescheduling VAPI call:", error);
  }
};

/**
 * Cancel a scheduled VAPI call
 */
export const cancelScheduledVapiCall = (appointmentId: string): void => {
  try {
    // Remove from scheduled calls
    const scheduledCallsStr = localStorage.getItem("scheduledVapiCalls");
    if (scheduledCallsStr) {
      const scheduledCalls = JSON.parse(scheduledCallsStr);
      const filteredCalls = scheduledCalls.filter(
        (call: any) => call.appointmentId !== appointmentId
      );
      localStorage.setItem("scheduledVapiCalls", JSON.stringify(filteredCalls));
    }

    // Remove individual call info
    localStorage.removeItem(`vapi_call_${appointmentId}`);

    console.log(`❌ Cancelled scheduled call for appointment ${appointmentId}`);
  } catch (error) {
    console.error("Error cancelling VAPI call:", error);
  }
};
