import { useEffect, useState } from "react";
import { Phone, Clock, CheckCircle, AlertCircle } from "lucide-react";
import { schedulePreScreeningCall, type PreScreeningData } from "../services/vapiService";
import { toast } from "sonner";
import { formatToE164, isValidE164 } from "../utils/phoneUtils";

interface AutoScheduleVapiCallProps {
  appointmentId: string;
  patientName: string;
  patientPhone: string;
  appointmentDate: string;
  appointmentTime: string;
  practitionerName: string;
  primaryReason: string;
  customCallTime?: string;
}

export function AutoScheduleVapiCall({
  appointmentId,
  patientName,
  patientPhone,
  appointmentDate,
  appointmentTime,
  practitionerName,
  primaryReason,
  customCallTime,
}: AutoScheduleVapiCallProps) {
  const [isScheduling, setIsScheduling] = useState(false);
  const [isScheduled, setIsScheduled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [callId, setCallId] = useState<string | null>(null);

  useEffect(() => {
    // Check if already scheduled
    const storedCall = localStorage.getItem(`vapi_call_${appointmentId}`);
    if (storedCall) {
      const callInfo = JSON.parse(storedCall);
      setIsScheduled(true);
      setCallId(callInfo.callId);
      return;
    }

    // Auto-schedule the call
    scheduleCall();
  }, [appointmentId]);

  const scheduleCall = async () => {
    setIsScheduling(true);
    setError(null);

    // Validate phone number format
    const formattedPhone = formatToE164(patientPhone);
    if (!formattedPhone || !isValidE164(formattedPhone)) {
      setError("Invalid phone number. Please update your profile with a valid phone number.");
      setIsScheduling(false);
      toast.error("Phone number required for AI pre-screening calls");
      return;
    }

    const callData: PreScreeningData = {
      appointmentId,
      patientName,
      patientPhone: formattedPhone,
      appointmentDate,
      appointmentTime,
      practitionerName,
      primaryReason,
      customCallTime: customCallTime || undefined, // Pass custom call time if provided
    };

    const result = await schedulePreScreeningCall(callData);

    if (result.success && result.callId) {
      setCallId(result.callId);
      setIsScheduled(true);
      
      // Save to localStorage
      const callInfo = {
        callId: result.callId,
        appointmentId,
        patientPhone: formattedPhone,
        status: "scheduled",
        scheduledAt: new Date().toISOString(),
        scheduledTime: result.scheduledTime,
        customCallTime: customCallTime || null,
      };
      localStorage.setItem(`vapi_call_${appointmentId}`, JSON.stringify(callInfo));
      
      // Show scheduled time
      const scheduledDate = new Date(result.scheduledTime || new Date());
      const formattedTime = scheduledDate.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
      
      toast.success(`✓ AI pre-screening call scheduled for ${formattedTime}`, {
        duration: 6000,
      });
    } else {
      setError(result.error || "Failed to schedule call");
      toast.error(`Failed to schedule AI call: ${result.error}`);
    }

    setIsScheduling(false);
  };

  const retrySchedule = () => {
    scheduleCall();
  };

  return (
    <div className="bg-white rounded-lg border-2 border-blue-200 p-4">
      <div className="flex items-start gap-3">
        {isScheduling && (
          <>
            <Clock className="w-5 h-5 text-blue-600 animate-pulse flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-gray-800">Scheduling AI Pre-Screening Call...</p>
              <p className="text-sm text-gray-600 mt-1">
                Setting up automated call to {patientPhone}
              </p>
            </div>
          </>
        )}

        {isScheduled && !error && (
          <>
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-gray-800">AI Pre-Screening Call Scheduled</p>
              <p className="text-sm text-gray-600 mt-1">
                You will receive a call at {patientPhone}
              </p>
              <p className="text-sm text-blue-700 font-medium mt-1">
                Scheduled for: {customCallTime || "15 minutes before appointment"}
              </p>
              {callId && (
                <p className="text-xs text-gray-500 mt-1">
                  Call ID: {callId}
                </p>
              )}
            </div>
          </>
        )}

        {error && (
          <>
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-gray-800">Call Scheduling Failed</p>
              <p className="text-sm text-red-600 mt-1">{error}</p>
              <div className="mt-2 space-x-2">
                <button
                  onClick={retrySchedule}
                  className="text-sm text-blue-600 hover:text-blue-700 font-semibold"
                >
                  Retry
                </button>
                <button
                  onClick={() => window.open("/vapi-settings", "_blank")}
                  className="text-sm text-gray-600 hover:text-gray-700 font-semibold"
                >
                  Configure VAPI Settings
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Phone Number Requirement Notice */}
      <div className="mt-3 pt-3 border-t border-gray-200">
        <p className="text-xs text-gray-600">
          <Phone className="w-3 h-3 inline mr-1" />
          <strong>Note:</strong> Make sure your phone number {patientPhone} is correct and can receive calls.
          {" "}Update in your profile if needed.
        </p>
      </div>
    </div>
  );
}