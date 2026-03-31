import { useEffect, useState } from "react";
import { Phone, Clock, CheckCircle, XCircle, AlertTriangle } from "lucide-react";

interface ScheduledCall {
  callId: string;
  patientName: string;
  patientPhone: string;
  appointmentDate: string;
  appointmentTime: string;
  scheduledTime: string;
  status: string;
  createdAt: string;
  executedAt?: string;
  completedAt?: string;
  failedAt?: string;
  missedAt?: string;
  error?: string;
}

export function ScheduledCallsMonitor() {
  const [scheduledCalls, setScheduledCalls] = useState<ScheduledCall[]>([]);

  useEffect(() => {
    loadScheduledCalls();

    // Refresh every 10 seconds
    const intervalId = setInterval(() => {
      loadScheduledCalls();
    }, 10000);

    return () => clearInterval(intervalId);
  }, []);

  const loadScheduledCalls = () => {
    const callsStr = localStorage.getItem("scheduledVapiCalls");
    if (!callsStr) {
      setScheduledCalls([]);
      return;
    }

    const calls = JSON.parse(callsStr);
    // Show only pending and recent calls (last 24 hours)
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentCalls = calls.filter((call: ScheduledCall) => {
      const createdAt = new Date(call.createdAt);
      return call.status === "pending" || createdAt > oneDayAgo;
    });

    setScheduledCalls(recentCalls);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="w-4 h-4 text-blue-600" />;
      case "calling":
        return <Phone className="w-4 h-4 text-purple-600 animate-pulse" />;
      case "completed":
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case "completed_demo":
        return <CheckCircle className="w-4 h-4 text-blue-600" />;
      case "failed":
        return <XCircle className="w-4 h-4 text-red-600" />;
      case "missed":
        return <AlertTriangle className="w-4 h-4 text-orange-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "pending":
        return "Scheduled";
      case "calling":
        return "Calling Now";
      case "completed":
        return "Completed";
      case "completed_demo":
        return "Demo";
      case "failed":
        return "Failed";
      case "missed":
        return "Missed";
      default:
        return status;
    }
  };

  const getTimeUntilCall = (scheduledTime: string) => {
    const now = new Date();
    const scheduled = new Date(scheduledTime);
    const diff = scheduled.getTime() - now.getTime();
    const minutes = Math.round(diff / 60000);

    if (minutes < 0) {
      return `${Math.abs(minutes)} min ago`;
    } else if (minutes === 0) {
      return "Now";
    } else if (minutes < 60) {
      return `in ${minutes} min`;
    } else {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return `in ${hours}h ${mins}m`;
    }
  };

  if (scheduledCalls.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
      <div className="flex items-center gap-3 mb-4">
        <Phone className="w-6 h-6 text-purple-600" />
        <h2 className="text-xl font-semibold text-gray-800">Scheduled Pre-Screening Calls</h2>
      </div>

      <div className="space-y-3">
        {scheduledCalls.map((call) => (
          <div
            key={call.callId}
            className={`p-4 rounded-lg border-2 ${
              call.status === "pending"
                ? "border-blue-200 bg-blue-50"
                : call.status === "calling"
                ? "border-purple-200 bg-purple-50 animate-pulse"
                : call.status === "completed" || call.status === "completed_demo"
                ? "border-green-200 bg-green-50"
                : call.status === "failed"
                ? "border-red-200 bg-red-50"
                : "border-orange-200 bg-orange-50"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 flex-1">
                {getStatusIcon(call.status)}
                <div className="flex-1">
                  <p className="font-semibold text-gray-800">{call.patientName}</p>
                  <p className="text-sm text-gray-600">{call.patientPhone}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-gray-500">
                      Appointment: {call.appointmentTime}
                    </span>
                  </div>
                  {call.error && (
                    <p className="text-xs text-red-600 mt-1">Error: {call.error}</p>
                  )}
                </div>
              </div>
              <div className="text-right">
                <span
                  className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                    call.status === "pending"
                      ? "bg-blue-100 text-blue-800"
                      : call.status === "calling"
                      ? "bg-purple-100 text-purple-800"
                      : call.status === "completed" || call.status === "completed_demo"
                      ? "bg-green-100 text-green-800"
                      : call.status === "failed"
                      ? "bg-red-100 text-red-800"
                      : "bg-orange-100 text-orange-800"
                  }`}
                >
                  {getStatusLabel(call.status)}
                </span>
                {call.status === "pending" && (
                  <p className="text-xs text-gray-600 mt-1">
                    {getTimeUntilCall(call.scheduledTime)}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-600">
          <Clock className="w-3 h-3 inline mr-1" />
          Calls are automatically initiated 15 minutes before each appointment
        </p>
      </div>
    </div>
  );
}
