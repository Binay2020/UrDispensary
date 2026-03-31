import { useEffect, useState } from "react";
import { Phone, Clock, AlertCircle, CheckCircle2, XCircle } from "lucide-react";
import { format } from "date-fns";

interface ScheduledCall {
  callId: string;
  appointmentId: string;
  patientName: string;
  patientPhone: string;
  appointmentDate: string;
  appointmentTime: string;
  scheduledTime: string;
  customCallTime?: string;
  status: string;
  createdAt: string;
  executedAt?: string;
  completedAt?: string;
  failedAt?: string;
  missedAt?: string;
  error?: string;
}

export function PreScreeningCallCountdown() {
  const [nextCall, setNextCall] = useState<ScheduledCall | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<string>("");
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    loadNextCall();

    // Update every second for accurate countdown
    const intervalId = setInterval(() => {
      loadNextCall();
      updateCountdown();
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  const loadNextCall = () => {
    const callsStr = localStorage.getItem("scheduledVapiCalls");
    if (!callsStr) {
      setNextCall(null);
      return;
    }

    const calls: ScheduledCall[] = JSON.parse(callsStr);
    
    // Find the next pending call
    const pendingCalls = calls
      .filter((call) => call.status === "pending")
      .sort((a, b) => {
        const timeA = new Date(a.scheduledTime).getTime();
        const timeB = new Date(b.scheduledTime).getTime();
        return timeA - timeB;
      });

    if (pendingCalls.length > 0) {
      setNextCall(pendingCalls[0]);
    } else {
      setNextCall(null);
    }
  };

  const updateCountdown = () => {
    if (!nextCall) {
      setTimeRemaining("");
      setProgress(100);
      return;
    }

    const now = new Date();
    const scheduledTime = new Date(nextCall.scheduledTime);
    const diff = scheduledTime.getTime() - now.getTime();

    if (diff <= 0) {
      setTimeRemaining("Calling now...");
      setProgress(0);
      return;
    }

    // Calculate days, hours, minutes, seconds
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    // Format countdown string
    let countdownStr = "";
    if (days > 0) {
      countdownStr = `${days}d ${hours}h ${minutes}m ${seconds}s`;
    } else if (hours > 0) {
      countdownStr = `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
      countdownStr = `${minutes}m ${seconds}s`;
    } else {
      countdownStr = `${seconds}s`;
    }

    setTimeRemaining(countdownStr);

    // Calculate progress (assuming 1 hour max for progress bar)
    const oneHour = 60 * 60 * 1000;
    const progressPercent = Math.min(100, (diff / oneHour) * 100);
    setProgress(progressPercent);
  };

  // Don't render if no upcoming calls
  if (!nextCall) {
    return null;
  }

  const scheduledTime = new Date(nextCall.scheduledTime);
  const diff = scheduledTime.getTime() - new Date().getTime();
  const isImminent = diff <= 5 * 60 * 1000; // Less than 5 minutes
  const isCallingNow = diff <= 0;

  return (
    <div
      className={`sticky top-4 z-40 rounded-2xl shadow-2xl border-4 overflow-hidden ${
        isCallingNow
          ? "border-purple-600 bg-gradient-to-r from-purple-500 to-pink-500 animate-pulse"
          : isImminent
          ? "border-orange-500 bg-gradient-to-r from-orange-50 to-yellow-50"
          : "border-blue-500 bg-gradient-to-r from-blue-50 to-indigo-50"
      }`}
    >
      {/* Header */}
      <div
        className={`px-6 py-4 ${
          isCallingNow
            ? "bg-purple-600"
            : isImminent
            ? "bg-orange-500"
            : "bg-blue-600"
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`p-2 rounded-full ${
                isCallingNow
                  ? "bg-white/20 animate-ping"
                  : "bg-white/20"
              }`}
            >
              <Phone
                className={`w-6 h-6 text-white ${
                  isCallingNow ? "animate-bounce" : ""
                }`}
              />
            </div>
            <div>
              <h3 className="text-white font-bold text-lg">
                {isCallingNow
                  ? "🔴 AI CALLING NOW"
                  : "AI Pre-Screening Call Scheduled"}
              </h3>
              <p className="text-white/90 text-sm">
                {nextCall.customCallTime ? "Custom time set" : "15 minutes before appointment"}
              </p>
            </div>
          </div>
          <div className="text-right">
            <div
              className={`text-3xl font-bold text-white ${
                isCallingNow ? "animate-pulse" : ""
              }`}
            >
              {timeRemaining}
            </div>
            <p className="text-white/90 text-xs mt-1">
              {isCallingNow ? "In Progress" : "Until Call"}
            </p>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      {!isCallingNow && (
        <div className="h-2 bg-gray-200">
          <div
            className={`h-full transition-all duration-1000 ${
              isImminent
                ? "bg-gradient-to-r from-orange-500 to-red-500"
                : "bg-gradient-to-r from-blue-500 to-indigo-500"
            }`}
            style={{ width: `${100 - progress}%` }}
          />
        </div>
      )}

      {/* Call Details */}
      <div className="px-6 py-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">
              Patient
            </p>
            <p className="text-gray-900 font-semibold">{nextCall.patientName}</p>
            <p className="text-gray-600 text-sm">{nextCall.patientPhone}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">
              Appointment
            </p>
            <p className="text-gray-900 font-semibold">{nextCall.appointmentTime}</p>
            <p className="text-gray-600 text-sm">{nextCall.appointmentDate}</p>
          </div>
        </div>

        {/* Call Time Info */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-gray-700">
                Scheduled Call Time:
              </span>
            </div>
            <span className="text-sm font-bold text-blue-700">
              {format(scheduledTime, "h:mm a")}
            </span>
          </div>
        </div>

        {/* Status Messages */}
        {isCallingNow && (
          <div className="mt-4 p-3 bg-purple-100 border-2 border-purple-300 rounded-lg">
            <div className="flex items-center gap-2">
              <Phone className="w-5 h-5 text-purple-700 animate-pulse" />
              <div>
                <p className="font-semibold text-purple-900">Call in progress!</p>
                <p className="text-sm text-purple-700">
                  Please answer the phone at {nextCall.patientPhone}
                </p>
              </div>
            </div>
          </div>
        )}

        {isImminent && !isCallingNow && (
          <div className="mt-4 p-3 bg-orange-100 border-2 border-orange-300 rounded-lg">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-orange-700" />
              <div>
                <p className="font-semibold text-orange-900">Call starting soon!</p>
                <p className="text-sm text-orange-700">
                  Make sure you're available to answer at {nextCall.patientPhone}
                </p>
              </div>
            </div>
          </div>
        )}

        {!isImminent && !isCallingNow && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-xs text-blue-800">
                <p className="font-semibold mb-1">What to expect:</p>
                <ul className="space-y-1 list-disc list-inside">
                  <li>AI will call you at {nextCall.patientPhone}</li>
                  <li>Call duration: 5-7 minutes</li>
                  <li>Questions about health screening</li>
                  <li>Summary sent to your doctor</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Debug Info (helpful for testing) */}
      <div className="px-6 py-3 bg-gray-100 border-t border-gray-200">
        <details className="text-xs text-gray-600">
          <summary className="cursor-pointer font-medium hover:text-gray-900">
            Debug Info (Click to expand)
          </summary>
          <div className="mt-2 space-y-1 font-mono text-xs">
            <p>Call ID: {nextCall.callId}</p>
            <p>Status: {nextCall.status}</p>
            <p>Scheduled: {nextCall.scheduledTime}</p>
            <p>Custom Time: {nextCall.customCallTime || "No"}</p>
            <p>Current Time: {new Date().toISOString()}</p>
            <p>Time Diff: {Math.round(diff / 1000)}s</p>
          </div>
        </details>
      </div>
    </div>
  );
}
