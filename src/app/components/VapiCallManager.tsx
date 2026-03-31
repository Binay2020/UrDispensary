import { useState, useRef, useEffect } from "react";
import { Phone, PhoneCall, CheckCircle, AlertCircle, Clock, FileText, PhoneOff } from "lucide-react";
import { toast } from "sonner";
import Vapi from "@vapi-ai/web";
import {
  schedulePreScreeningCall,
  getCallStatus,
  getCallTranscript,
  formatPreScreeningSummary,
  initializeVapi,
  startPreScreeningCall,
  type PreScreeningData,
  type ScreeningAnswers,
} from "../services/vapiService";
import { processCompletedCall } from "../services/callTranscriptProcessor";

interface VapiCallManagerProps {
  appointmentId: string;
  patientName: string;
  patientPhone: string;
  appointmentDate: string;
  appointmentTime: string;
  practitionerName: string;
  primaryReason: string;
  onCallCompleted?: (screeningData: ScreeningAnswers) => void;
}

type CallStatus = "idle" | "scheduling" | "scheduled" | "in-progress" | "completed" | "failed";

export function VapiCallManager({
  appointmentId,
  patientName,
  patientPhone,
  appointmentDate,
  appointmentTime,
  practitionerName,
  primaryReason,
  onCallCompleted,
}: VapiCallManagerProps) {
  const [callStatus, setCallStatus] = useState<CallStatus>("idle");
  const [callId, setCallId] = useState<string | null>(null);
  const [screeningData, setScreeningData] = useState<ScreeningAnswers | null>(null);
  const [transcript, setTranscript] = useState<string>("");
  const [showTranscript, setShowTranscript] = useState(false);
  const [useDemoMode, setUseDemoMode] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  
  const vapiRef = useRef<Vapi | null>(null);

  // Initialize VAPI client
  useEffect(() => {
    try {
      vapiRef.current = initializeVapi();
      
      // Check if real API key is configured
      const settings = localStorage.getItem("vapiSettings");
      if (settings) {
        const parsed = JSON.parse(settings);
        if (parsed.publicKey && parsed.publicKey !== "YOUR_VAPI_PUBLIC_KEY_HERE") {
          setUseDemoMode(false);
        }
      }
    } catch (error) {
      console.error("Error initializing VAPI:", error);
      setUseDemoMode(true);
    }
  }, []);

  // Setup VAPI event listeners
  useEffect(() => {
    if (!vapiRef.current || useDemoMode) return;

    const vapi = vapiRef.current;

    // Call started
    vapi.on("call-start", () => {
      console.log("Call started");
      setCallStatus("in-progress");
      setIsConnected(true);
      toast.info("Pre-screening call in progress...");
    });

    // Call ended
    vapi.on("call-end", () => {
      console.log("Call ended");
      setIsConnected(false);
      setCallStatus("completed");
      toast.success("Pre-screening call completed!");
    });

    // Speech started/ended for visual feedback
    vapi.on("speech-start", () => {
      console.log("Assistant speaking");
    });

    vapi.on("speech-end", () => {
      console.log("Assistant finished speaking");
    });

    // Function call for data extraction
    vapi.on("function-call", (functionCall: any) => {
      console.log("Function called:", functionCall);
      
      if (functionCall.name === "save_screening_data") {
        const extractedData = functionCall.parameters as ScreeningAnswers;
        setScreeningData(extractedData);
        
        // Save to localStorage
        localStorage.setItem(
          `screening_${appointmentId}`,
          JSON.stringify(extractedData)
        );

        if (onCallCompleted) {
          onCallCompleted(extractedData);
        }
      }
    });

    // Message updates for transcript
    vapi.on("message", (message: any) => {
      console.log("Message:", message);
      if (message.type === "transcript" && message.transcript) {
        setTranscript(prev => prev + `\n${message.role}: ${message.transcript}`);
      }
    });

    // Error handling
    vapi.on("error", (error: any) => {
      console.error("VAPI error:", error);
      setCallStatus("failed");
      toast.error("Call error: " + (error.message || "Unknown error"));
    });

    // Cleanup
    return () => {
      vapi.removeAllListeners();
    };
  }, [useDemoMode, appointmentId, onCallCompleted]);

  const scheduleCall = async () => {
    setCallStatus("scheduling");

    const callData: PreScreeningData = {
      appointmentId,
      patientName,
      patientPhone,
      appointmentDate,
      appointmentTime,
      practitionerName,
      primaryReason,
    };

    const result = await schedulePreScreeningCall(callData);

    if (result.success && result.callId) {
      setCallId(result.callId);
      setCallStatus("scheduled");
      toast.success("Pre-screening call scheduled successfully!");

      // Save to localStorage
      const callInfo = {
        callId: result.callId,
        appointmentId,
        status: "scheduled",
        scheduledAt: new Date().toISOString(),
      };
      localStorage.setItem(`vapi_call_${appointmentId}`, JSON.stringify(callInfo));
    } else {
      setCallStatus("failed");
      toast.error(result.error || "Failed to schedule call");
    }
  };

  const startCallNow = async () => {
    if (!vapiRef.current) {
      toast.error("VAPI not initialized");
      return;
    }

    setCallStatus("scheduling");

    const callData: PreScreeningData = {
      appointmentId,
      patientName,
      patientPhone,
      appointmentDate,
      appointmentTime,
      practitionerName,
      primaryReason,
    };

    const result = await startPreScreeningCall(callData, vapiRef.current);

    if (result.success && result.callId) {
      setCallId(result.callId);
      toast.success("Calling patient now...");
    } else {
      setCallStatus("failed");
      toast.error(result.error || "Failed to start call");
    }
  };

  const stopCall = () => {
    if (vapiRef.current && isConnected) {
      vapiRef.current.stop();
      setIsConnected(false);
      setCallStatus("completed");
    }
  };

  const checkCallStatus = async () => {
    if (!callId) return;

    const status = await getCallStatus(callId);
    if (status) {
      if (status.status === "completed") {
        setCallStatus("completed");
        fetchTranscript();
      } else if (status.status === "in-progress") {
        setCallStatus("in-progress");
      }
    }
  };

  const fetchTranscript = async () => {
    if (!callId) return;

    const result = await getCallTranscript(callId);
    if (result) {
      setTranscript(result.transcript);
      setScreeningData(result.screeningData);

      // Save screening data
      localStorage.setItem(
        `screening_${appointmentId}`,
        JSON.stringify(result.screeningData)
      );

      // Process and format doctor's notes
      const scheduledCallsStr = localStorage.getItem("scheduledVapiCalls");
      if (scheduledCallsStr) {
        const scheduledCalls = JSON.parse(scheduledCallsStr);
        const callData = scheduledCalls.find((c: any) => c.vapiCallId === callId || c.callId === callId);
        
        if (callData) {
          await processCompletedCall(callId, callData);
          console.log("✅ Transcript processed and added to doctor's notes");
        }
      }

      if (onCallCompleted) {
        onCallCompleted(result.screeningData);
      }
    }
  };

  const simulateCall = async () => {
    setCallStatus("scheduling");
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const mockCallId = `vapi_call_${Date.now()}`;
    setCallId(mockCallId);
    setCallStatus("scheduled");
    toast.success("Pre-screening call scheduled!");

    // Simulate call in progress
    setTimeout(() => {
      setCallStatus("in-progress");
      toast.info("Pre-screening call in progress...");
    }, 3000);

    // Simulate call completion
    setTimeout(async () => {
      setCallStatus("completed");
      const result = await getCallTranscript(mockCallId);
      if (result) {
        setTranscript(result.transcript);
        setScreeningData(result.screeningData);
        toast.success("Pre-screening call completed!");

        if (onCallCompleted) {
          onCallCompleted(result.screeningData);
        }
      }
    }, 8000);
  };

  useEffect(() => {
    // Check for existing call info
    const storedCallInfo = localStorage.getItem(`vapi_call_${appointmentId}`);
    if (storedCallInfo) {
      const callInfo = JSON.parse(storedCallInfo);
      setCallId(callInfo.callId);
      setCallStatus(callInfo.status);

      // Check if screening data exists
      const storedScreening = localStorage.getItem(`screening_${appointmentId}`);
      if (storedScreening) {
        setScreeningData(JSON.parse(storedScreening));
      }
    }
  }, [appointmentId]);

  const renderStatusIcon = () => {
    switch (callStatus) {
      case "scheduling":
        return <Clock className="w-6 h-6 text-blue-600 animate-pulse" />;
      case "scheduled":
        return <Phone className="w-6 h-6 text-green-600" />;
      case "in-progress":
        return <PhoneCall className="w-6 h-6 text-blue-600 animate-pulse" />;
      case "completed":
        return <CheckCircle className="w-6 h-6 text-green-600" />;
      case "failed":
        return <AlertCircle className="w-6 h-6 text-red-600" />;
      default:
        return <Phone className="w-6 h-6 text-gray-400" />;
    }
  };

  const getStatusText = () => {
    switch (callStatus) {
      case "scheduling":
        return "Scheduling pre-screening call...";
      case "scheduled":
        return "Pre-screening call scheduled";
      case "in-progress":
        return "Pre-screening call in progress";
      case "completed":
        return "Pre-screening completed";
      case "failed":
        return "Failed to schedule call";
      default:
        return "Pre-screening call not scheduled";
    }
  };

  const getStatusColor = () => {
    switch (callStatus) {
      case "scheduling":
      case "in-progress":
        return "bg-blue-50 border-blue-200";
      case "scheduled":
      case "completed":
        return "bg-green-50 border-green-200";
      case "failed":
        return "bg-red-50 border-red-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  return (
    <div className="space-y-4">
      <div className={`border-2 rounded-xl p-6 ${getStatusColor()}`}>
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">{renderStatusIcon()}</div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-gray-800">AI Pre-Screening Call</h3>
              {!useDemoMode && (
                <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">
                  Live Mode
                </span>
              )}
              {useDemoMode && (
                <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full">
                  Demo Mode
                </span>
              )}
            </div>
            <p className="text-sm text-gray-700 mb-4">{getStatusText()}</p>

            {callStatus === "idle" && (
              <div className="space-y-3">
                <p className="text-sm text-gray-600">
                  The AI assistant will call {patientName} at {patientPhone} approximately 15
                  minutes before the appointment to conduct pre-screening.
                </p>
                <div className="flex gap-3">
                  {useDemoMode ? (
                    <button
                      onClick={simulateCall}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2"
                    >
                      <Phone className="w-4 h-4" />
                      Simulate Pre-Screening Call
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={startCallNow}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2"
                      >
                        <PhoneCall className="w-4 h-4" />
                        Call Now (Test)
                      </button>
                      <button
                        onClick={scheduleCall}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2"
                      >
                        <Clock className="w-4 h-4" />
                        Schedule Call
                      </button>
                    </>
                  )}
                </div>
                {useDemoMode && (
                  <p className="text-xs text-gray-500">
                    * Demo mode - Configure VAPI API keys in Settings for real calls
                  </p>
                )}
              </div>
            )}

            {callStatus === "in-progress" && !useDemoMode && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                    <div
                      className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                    <div
                      className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"
                      style={{ animationDelay: "0.4s" }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600">
                    Call in progress with patient...
                  </span>
                </div>
                <button
                  onClick={stopCall}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2"
                >
                  <PhoneOff className="w-4 h-4" />
                  End Call
                </button>
              </div>
            )}

            {callStatus === "in-progress" && useDemoMode && (
              <div className="flex items-center gap-2">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                  <div
                    className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"
                    style={{ animationDelay: "0.4s" }}
                  ></div>
                </div>
                <span className="text-sm text-gray-600">
                  Simulating call in progress...
                </span>
              </div>
            )}

            {callStatus === "scheduled" && (
              <div className="space-y-2">
                <p className="text-sm text-gray-600">
                  Call ID: <span className="font-mono">{callId}</span>
                </p>
                <p className="text-sm text-gray-600">
                  Scheduled for: {appointmentDate} at{" "}
                  {(() => {
                    const [time, period] = appointmentTime.split(" ");
                    const [hour, minute] = time.split(":");
                    let callHour = parseInt(hour);
                    if (period === "PM" && callHour !== 12) callHour += 12;
                    callHour -= 1; // 15 minutes before means at least 1 hour difference display
                    return `~${callHour}:45 ${period}`;
                  })()}
                </p>
              </div>
            )}

            {callStatus === "completed" && screeningData && (
              <div className="space-y-3">
                <div className="bg-white rounded-lg p-4 border border-green-300">
                  <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    Screening Results
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Age Verified:</span>
                      <span className="font-medium">
                        {screeningData.ageVerified ? (
                          <span className="text-green-600">✓ Yes</span>
                        ) : (
                          <span className="text-red-600">✗ No</span>
                        )}
                        {screeningData.age && ` (${screeningData.age} years)`}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Known Allergies:</span>
                      <span className="font-medium">
                        {screeningData.hasAllergies ? "Yes" : "None"}
                      </span>
                    </div>
                    {screeningData.hasAllergies && screeningData.allergies && (
                      <div className="pl-4 text-gray-600">
                        {screeningData.allergies.join(", ")}
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-600">Mental Health History:</span>
                      <span className="font-medium">
                        {screeningData.mentalHealthHistory ? "Yes" : "No"}
                      </span>
                    </div>
                    {screeningData.mentalHealthHistory &&
                      screeningData.mentalHealthDetails && (
                        <div className="pl-4 text-gray-600">
                          {screeningData.mentalHealthDetails}
                        </div>
                      )}
                    {screeningData.additionalConcerns && (
                      <div className="pt-2 border-t">
                        <span className="text-gray-600">Additional Concerns:</span>
                        <p className="mt-1 text-gray-700">
                          {screeningData.additionalConcerns}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => setShowTranscript(!showTranscript)}
                  className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-semibold"
                >
                  <FileText className="w-4 h-4" />
                  {showTranscript ? "Hide" : "View"} Call Transcript
                </button>

                {showTranscript && (
                  <div className="bg-white rounded-lg p-4 border border-gray-300">
                    <h4 className="font-semibold text-gray-800 mb-2 text-sm">
                      Call Transcript
                    </h4>
                    <pre className="text-xs text-gray-700 whitespace-pre-wrap font-mono">
                      {transcript}
                    </pre>
                  </div>
                )}

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-xs text-blue-800">
                    ✓ Pre-screening summary has been posted to {practitionerName} for
                    review before the appointment.
                  </p>
                </div>
              </div>
            )}

            {callStatus === "failed" && (
              <button
                onClick={scheduleCall}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
              >
                Retry Scheduling Call
              </button>
            )}
          </div>
        </div>
      </div>

      {callStatus === "completed" && screeningData && (
        <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-xl p-4 text-white">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm">
              Pre-screening completed successfully. Summary has been sent to the doctor via
              Salesforce.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}