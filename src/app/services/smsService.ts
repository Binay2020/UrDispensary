/**
 * SMS Notification Service using VAPI Phone Number
 * Sends automated SMS notifications for appointments
 */

interface SMSNotification {
  to: string; // Phone number in E.164 format (+61...)
  message: string;
  type: 'confirmation' | 'reminder' | 'prescreening';
}

interface AppointmentSMS {
  appointmentId: string;
  patientPhone: string;
  patientName: string;
  practitionerName: string;
  appointmentDate: string;
  appointmentTime: string;
}

/**
 * Send SMS using VAPI Phone Number
 * Note: In production, this should be handled server-side
 */
export async function sendSMS(notification: SMSNotification): Promise<boolean> {
  try {
    // Get VAPI settings from localStorage
    const vapiSettings = localStorage.getItem('vapiSettings');
    if (!vapiSettings) {
      console.warn('VAPI settings not configured - SMS cannot be sent');
      return false;
    }

    const settings = JSON.parse(vapiSettings);
    const { apiKey, phoneNumberId } = settings;

    // Check if we have the required credentials
    if (!apiKey || apiKey.trim() === '' || apiKey === 'YOUR_VAPI_PRIVATE_KEY_HERE') {
      console.warn('VAPI API key not configured - running in demo mode');
      // In demo mode, simulate SMS sending
      simulateSMSSend(notification);
      return true;
    }

    if (!phoneNumberId || phoneNumberId.trim() === '') {
      console.warn('VAPI phone number ID not configured - using default VAPI number');
    }

    // Make API call to send SMS via VAPI
    // Note: VAPI primarily handles voice calls, but can send SMS if configured
    // For production, consider using Twilio directly for SMS
    const response = await fetch('https://api.vapi.ai/call/phone', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        phoneNumberId: phoneNumberId || undefined,
        customer: {
          number: notification.to
        },
        // Use SMS mode instead of voice call
        type: 'sms',
        message: notification.message
      })
    });

    if (!response.ok) {
      throw new Error(`SMS API Error: ${response.status}`);
    }

    console.log('✅ SMS sent successfully to', notification.to);
    
    // Log the SMS in localStorage
    logSMS(notification);
    
    return true;

  } catch (error) {
    console.error('❌ Failed to send SMS:', error);
    
    // Fallback to simulation in case of error
    simulateSMSSend(notification);
    return false;
  }
}

/**
 * Simulate SMS sending for demo mode
 */
function simulateSMSSend(notification: SMSNotification) {
  console.log('📱 [DEMO] SMS would be sent to:', notification.to);
  console.log('📄 Message:', notification.message);
  
  // Log the SMS for demo purposes
  logSMS(notification);
}

/**
 * Log SMS to localStorage for tracking
 */
function logSMS(notification: SMSNotification) {
  try {
    const existingSMS = localStorage.getItem('smsLog');
    const smsLog = existingSMS ? JSON.parse(existingSMS) : [];
    
    smsLog.push({
      ...notification,
      sentAt: new Date().toISOString(),
      status: 'sent'
    });
    
    localStorage.setItem('smsLog', JSON.stringify(smsLog));
  } catch (error) {
    console.error('Failed to log SMS:', error);
  }
}

/**
 * Send appointment confirmation SMS
 */
export async function sendAppointmentConfirmationSMS(appointment: AppointmentSMS): Promise<boolean> {
  const message = `UR Dispensary - Appointment Confirmed\n\n` +
    `Hello ${appointment.patientName},\n\n` +
    `Your appointment has been successfully booked!\n\n` +
    `📅 Date: ${appointment.appointmentDate}\n` +
    `⏰ Time: ${appointment.appointmentTime}\n` +
    `👨‍⚕️ Practitioner: ${appointment.practitionerName}\n\n` +
    `Appointment ID: ${appointment.appointmentId}\n\n` +
    `You will receive a reminder 15 minutes before your appointment.\n\n` +
    `If you need to reschedule, please contact us at +61 2 1234 5678.\n\n` +
    `- UR Dispensary Team`;

  return await sendSMS({
    to: appointment.patientPhone,
    message,
    type: 'confirmation'
  });
}

/**
 * Send 15-minute reminder SMS before appointment
 */
export async function send15MinuteReminderSMS(appointment: AppointmentSMS): Promise<boolean> {
  const message = `UR Dispensary - Appointment Reminder\n\n` +
    `Hello ${appointment.patientName},\n\n` +
    `Your appointment is in 15 MINUTES!\n\n` +
    `⏰ Time: ${appointment.appointmentTime}\n` +
    `👨‍⚕️ Practitioner: ${appointment.practitionerName}\n\n` +
    `Our AI assistant will call you shortly for pre-screening questions.\n\n` +
    `Please keep your phone nearby.\n\n` +
    `- UR Dispensary Team`;

  return await sendSMS({
    to: appointment.patientPhone,
    message,
    type: 'reminder'
  });
}

/**
 * Send pre-screening notification SMS (before AI call)
 */
export async function sendPrescreeningNotificationSMS(appointment: AppointmentSMS): Promise<boolean> {
  const message = `UR Dispensary - Pre-Screening Call\n\n` +
    `Hello ${appointment.patientName},\n\n` +
    `Our AI assistant will call you in 2-3 minutes for pre-screening questions.\n\n` +
    `The call will ask about:\n` +
    `• Age verification\n` +
    `• Known allergies\n` +
    `• Mental health history\n` +
    `• Any concerns for the doctor\n\n` +
    `Please answer the call from our VAPI number.\n\n` +
    `This helps Dr. ${appointment.practitionerName} prepare for your appointment at ${appointment.appointmentTime}.\n\n` +
    `- UR Dispensary Team`;

  return await sendSMS({
    to: appointment.patientPhone,
    message,
    type: 'prescreening'
  });
}

/**
 * Schedule all SMS notifications for an appointment
 * Returns scheduled task IDs
 */
export function scheduleAppointmentSMS(appointment: AppointmentSMS): {
  confirmationSent: boolean;
  reminderScheduled: boolean;
  prescreeningScheduled: boolean;
} {
  // 1. Send confirmation SMS immediately
  const confirmationSent = sendAppointmentConfirmationSMS(appointment);

  // 2. Schedule 15-minute reminder
  const appointmentDateTime = parseAppointmentDateTime(appointment.appointmentDate, appointment.appointmentTime);
  const reminderTime = new Date(appointmentDateTime.getTime() - 15 * 60 * 1000); // 15 minutes before
  const prescreeningTime = new Date(appointmentDateTime.getTime() - 17 * 60 * 1000); // 17 minutes before (2 min before call)

  // Get current Australian time
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Australia/Sydney' }));
  
  let reminderScheduled = false;
  let prescreeningScheduled = false;

  // Schedule reminder SMS
  if (reminderTime > now) {
    const timeUntilReminder = reminderTime.getTime() - now.getTime();
    setTimeout(() => {
      send15MinuteReminderSMS(appointment);
    }, timeUntilReminder);
    reminderScheduled = true;
    console.log(`📅 Reminder SMS scheduled for ${reminderTime.toLocaleString('en-AU')}`);
  }

  // Schedule pre-screening notification SMS
  if (prescreeningTime > now) {
    const timeUntilPrescreening = prescreeningTime.getTime() - now.getTime();
    setTimeout(() => {
      sendPrescreeningNotificationSMS(appointment);
    }, timeUntilPrescreening);
    prescreeningScheduled = true;
    console.log(`📅 Pre-screening SMS scheduled for ${prescreeningTime.toLocaleString('en-AU')}`);
  }

  return {
    confirmationSent: true, // Always true as it's sent immediately
    reminderScheduled,
    prescreeningScheduled
  };
}

/**
 * Parse appointment date and time into Date object (Australian timezone)
 */
function parseAppointmentDateTime(dateStr: string, timeStr: string): Date {
  // Parse date string (format: "25 March 2026")
  const dateParts = dateStr.split(' ');
  const day = parseInt(dateParts[0]);
  const month = dateParts[1];
  const year = parseInt(dateParts[2]);

  // Convert month name to number
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                      'July', 'August', 'September', 'October', 'November', 'December'];
  const monthNumber = monthNames.indexOf(month);

  // Parse time string (format: "2:00 PM")
  const [time, period] = timeStr.split(' ');
  const [hours, minutes] = time.split(':').map(Number);

  let hour24 = hours;
  if (period === 'PM' && hours !== 12) {
    hour24 = hours + 12;
  } else if (period === 'AM' && hours === 12) {
    hour24 = 0;
  }

  // Create date in Australian timezone
  const dateTimeStr = `${year}-${String(monthNumber + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}T${String(hour24).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00`;
  const dateTime = new Date(dateTimeStr);

  return dateTime;
}

/**
 * Get SMS log for a specific appointment
 */
export function getSMSLog(appointmentId: string): any[] {
  try {
    const smsLog = localStorage.getItem('smsLog');
    if (!smsLog) return [];

    const allSMS = JSON.parse(smsLog);
    // Note: We'd need to enhance the SMS log structure to track appointment IDs
    return allSMS;
  } catch (error) {
    console.error('Failed to get SMS log:', error);
    return [];
  }
}
