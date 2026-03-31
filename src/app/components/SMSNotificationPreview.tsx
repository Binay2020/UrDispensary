import { MessageSquare, Clock, Phone, CheckCircle } from "lucide-react";

interface SMSNotificationPreviewProps {
  phoneNumber: string;
}

export function SMSNotificationPreview({ phoneNumber }: SMSNotificationPreviewProps) {
  return (
    <div className="bg-gradient-to-br from-blue-50 to-green-50 rounded-xl p-6 border-2 border-blue-200">
      <div className="flex items-center gap-3 mb-4">
        <MessageSquare className="w-6 h-6 text-blue-600" />
        <h3 className="font-semibold text-gray-800">Automated SMS Notifications</h3>
      </div>

      <p className="text-sm text-gray-600 mb-4">
        When appointments are booked, patients automatically receive SMS notifications to their registered phone number using VAPI's phone system.
      </p>

      <div className="space-y-4">
        {/* Confirmation SMS */}
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-start gap-3 mb-2">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-semibold text-gray-800 text-sm mb-1">Appointment Confirmation</h4>
              <p className="text-xs text-gray-600">Sent immediately after booking</p>
            </div>
          </div>
          <div className="bg-gray-50 rounded p-3 mt-2">
            <p className="text-xs text-gray-700 font-mono leading-relaxed">
              UR Dispensary - Appointment Confirmed<br/><br/>
              Hello [Patient Name],<br/><br/>
              Your appointment has been successfully booked!<br/><br/>
              📅 Date: [Date]<br/>
              ⏰ Time: [Time]<br/>
              👨‍⚕️ Practitioner: [Doctor Name]<br/><br/>
              Appointment ID: [ID]<br/><br/>
              You will receive a reminder 15 minutes before your appointment.
            </p>
          </div>
        </div>

        {/* 15-Minute Reminder */}
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-start gap-3 mb-2">
            <Clock className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-semibold text-gray-800 text-sm mb-1">15-Minute Reminder</h4>
              <p className="text-xs text-gray-600">Sent 15 minutes before appointment</p>
            </div>
          </div>
          <div className="bg-gray-50 rounded p-3 mt-2">
            <p className="text-xs text-gray-700 font-mono leading-relaxed">
              UR Dispensary - Appointment Reminder<br/><br/>
              Hello [Patient Name],<br/><br/>
              Your appointment is in 15 MINUTES!<br/><br/>
              ⏰ Time: [Time]<br/>
              👨‍⚕️ Practitioner: [Doctor Name]<br/><br/>
              Our AI assistant will call you shortly for pre-screening questions.<br/><br/>
              Please keep your phone nearby.
            </p>
          </div>
        </div>

        {/* Pre-Screening Call Notification */}
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-start gap-3 mb-2">
            <Phone className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-semibold text-gray-800 text-sm mb-1">Pre-Screening Call Notification</h4>
              <p className="text-xs text-gray-600">Sent 17 minutes before appointment (2 minutes before AI call)</p>
            </div>
          </div>
          <div className="bg-gray-50 rounded p-3 mt-2">
            <p className="text-xs text-gray-700 font-mono leading-relaxed">
              UR Dispensary - Pre-Screening Call<br/><br/>
              Hello [Patient Name],<br/><br/>
              Our AI assistant will call you in 2-3 minutes for pre-screening questions.<br/><br/>
              The call will ask about:<br/>
              • Age verification<br/>
              • Known allergies<br/>
              • Mental health history<br/>
              • Any concerns for the doctor<br/><br/>
              Please answer the call from our VAPI number.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
        <p className="text-xs text-blue-800">
          <strong>📱 Using VAPI Phone Number:</strong> All SMS notifications are sent using your configured VAPI phone number ID. 
          Messages are sent to the patient's registered mobile number in +61 format.
        </p>
      </div>

      {phoneNumber && (
        <div className="mt-3 bg-green-50 border border-green-200 rounded-lg p-3">
          <p className="text-xs text-green-800">
            <strong>✓ VAPI Phone Number Configured:</strong> {phoneNumber}
          </p>
        </div>
      )}
    </div>
  );
}
