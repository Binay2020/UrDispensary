import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router";
import { CheckCircle, Calendar, Clock, UserCircle, Phone, MessageSquare, Home, FileText, MessageCircle } from "lucide-react";
import { AutoScheduleVapiCall } from "../components/AutoScheduleVapiCall";

interface Appointment {
  id: string;
  practitioner: string;
  date: string;
  time: string;
  reason: string;
  additionalDetails?: string;
  includeAICall: boolean;
  customCallTime?: string;
  status: string;
  createdAt: string;
}

export function AppointmentConfirmation() {
  const navigate = useNavigate();
  const location = useLocation();
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [userInfo, setUserInfo] = useState<any>(null);

  useEffect(() => {
    const appointmentData = location.state?.appointment;
    if (appointmentData) {
      setAppointment(appointmentData);
    } else {
      // Redirect to dashboard if no appointment data
      navigate("/dashboard");
    }

    // Load user info for VAPI call
    const storedRegistration = localStorage.getItem("userRegistration");
    if (storedRegistration) {
      setUserInfo(JSON.parse(storedRegistration));
    }
  }, [location, navigate]);

  if (!appointment) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          {/* Success Animation */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              Appointment Confirmed!
            </h1>
            <p className="text-gray-600">
              Your consultation has been successfully scheduled
            </p>
          </div>

          {/* Appointment Details Card */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
            <div className="flex items-center justify-between mb-6 pb-6 border-b">
              <div>
                <p className="text-sm text-gray-500">Appointment ID</p>
                <p className="font-mono text-gray-800 font-semibold">{appointment.id}</p>
              </div>
              <div className="px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                Confirmed
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <UserCircle className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Practitioner</p>
                  <p className="font-semibold text-gray-800 text-lg">{appointment.practitioner}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Date</p>
                  <p className="font-semibold text-gray-800 text-lg">{appointment.date}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Time</p>
                  <p className="font-semibold text-gray-800 text-lg">{appointment.time}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Reason for Visit</p>
                  <p className="font-semibold text-gray-800">{appointment.reason}</p>
                  {appointment.additionalDetails && (
                    <p className="text-sm text-gray-600 mt-1">{appointment.additionalDetails}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Auto-Schedule VAPI AI Pre-Consultation */}
          {appointment.includeAICall && userInfo && (
            <div className="mb-6">
              <AutoScheduleVapiCall
                appointmentId={appointment.id}
                patientName={`${userInfo.firstName} ${userInfo.lastName}`}
                patientPhone={userInfo.phone || ""}
                appointmentDate={appointment.date}
                appointmentTime={appointment.time}
                practitionerName={appointment.practitioner}
                primaryReason={appointment.reason}
                customCallTime={appointment.customCallTime}
              />
            </div>
          )}

          {/* SMS Notification Info */}
          <div className="bg-white rounded-xl shadow-md p-6 mb-6">
            <div className="flex items-start gap-4">
              <MessageSquare className="w-6 h-6 text-green-600 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">Confirmation SMS Sent</h3>
                <p className="text-sm text-gray-600">
                  A confirmation message with all appointment details has been sent to {userInfo?.phone || "your registered mobile number"}. 
                  You'll also receive reminder notifications and updates if there are any changes.
                </p>
              </div>
            </div>
          </div>

          {/* What to Expect */}
          <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-xl p-6 mb-6 border border-green-200">
            <h3 className="font-semibold text-gray-800 mb-3">What to Expect Next</h3>
            <div className="space-y-3 text-sm text-gray-700">
              <div className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-xs">1</span>
                <p>AI pre-screening call {appointment.customCallTime || "15 minutes"} before your appointment</p>
              </div>
              <div className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-xs">2</span>
                <p>Summary of pre-screening will be shared with your doctor</p>
              </div>
              <div className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-xs">3</span>
                <p>Doctor consultation at your scheduled time</p>
              </div>
              <div className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-xs">4</span>
                <p>Assessment and potential prescription issuance (if suitable)</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => navigate("/dashboard")}
              className="flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors"
            >
              <Home className="w-5 h-5" />
              Go to Dashboard
            </button>
            <button
              onClick={() => navigate("/book-appointment")}
              className="flex-1 flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-800 font-semibold py-4 px-6 rounded-lg border-2 border-gray-200 transition-colors"
            >
              <Calendar className="w-5 h-5" />
              Book Another
            </button>
          </div>

          {/* Important Note */}
          <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800">
              <strong>Important:</strong> Please arrive 10 minutes early for your appointment. 
              Bring any relevant medical documents or test results that may help with your consultation.
              Make sure your phone ({userInfo?.phone}) is available to receive the AI pre-screening call.
            </p>
          </div>

          <div className="mt-6 text-center text-sm text-gray-500">
            <p>Appointment saved in Salesforce scheduling system</p>
            <p className="mt-1">Need to make changes? Contact us or visit your dashboard</p>
          </div>
        </div>
      </div>
    </div>
  );
}