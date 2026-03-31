import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, Settings, Save, Key, Phone, MessageSquare, Info, PlayCircle, PhoneOff } from "lucide-react";
import { toast } from "sonner";
import { VapiQuickStart } from "../components/VapiQuickStart";
import { VapiAssistantPreview } from "../components/VapiAssistantPreview";
import { SMSNotificationPreview } from "../components/SMSNotificationPreview";
import Vapi from "@vapi-ai/web";
import { createCustomAssistantConfig } from "../services/vapiService";

export function VapiSettings() {
  const navigate = useNavigate();
  const [publicKey, setPublicKey] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [voiceProvider, setVoiceProvider] = useState("11labs");
  const [voiceId, setVoiceId] = useState("paula");
  const [isTestCallActive, setIsTestCallActive] = useState(false);
  const [vapi, setVapi] = useState<Vapi | null>(null);
  const [callStatus, setCallStatus] = useState<string>("");
  const [showTestModal, setShowTestModal] = useState(false);
  const [testPhoneNumber, setTestPhoneNumber] = useState("");
  const [vapiPhoneNumber, setVapiPhoneNumber] = useState("");

  useEffect(() => {
    // Load existing VAPI settings
    const settings = localStorage.getItem("vapiSettings");
    if (settings) {
      const parsed = JSON.parse(settings);
      setPublicKey(parsed.publicKey || "");
      setApiKey(parsed.apiKey || "");
      setVoiceProvider(parsed.voiceProvider || "11labs");
      setVoiceId(parsed.voiceId || "paula");
      setVapiPhoneNumber(parsed.phoneNumberId || "");
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation - just check if keys are provided
    if (!publicKey || publicKey.trim() === "" || publicKey === "YOUR_VAPI_PUBLIC_KEY_HERE") {
      toast.error("Please enter your VAPI Public Key");
      return;
    }

    const settings = {
      publicKey,
      apiKey,
      voiceProvider,
      voiceId,
      phoneNumberId: vapiPhoneNumber
    };

    localStorage.setItem("vapiSettings", JSON.stringify(settings));
    toast.success("VAPI settings saved successfully!");
  };

  const handleStartTestCall = async () => {
    // Check if using placeholder/demo keys
    const isDemoMode = !apiKey || 
                       apiKey.trim() === "" ||
                       apiKey === "YOUR_VAPI_PRIVATE_KEY_HERE";

    if (isDemoMode) {
      // Start demo mode instead
      handleStartDemoCall();
      return;
    }

    // Validate phone number
    if (!testPhoneNumber || testPhoneNumber.trim() === "") {
      toast.error("Please enter a phone number to call");
      return;
    }

    setShowTestModal(true);
    setIsTestCallActive(true);
    setCallStatus("Initiating outbound call to " + testPhoneNumber + "...");

    try {
      console.log("Creating outbound call with VAPI API");

      // Build the assistant configuration
      const testAssistant: any = {
        name: "UR Dispensary Test",
        model: {
          provider: "openai",
          model: "gpt-3.5-turbo",
          messages: [
            {
              role: "system",
              content: "You are a friendly medical assistant for UR Dispensary. Greet the test patient warmly, confirm you're testing the AI system, ask them their age to verify they're 18+, ask about any allergies, and thank them for testing. Keep it brief and natural."
            }
          ]
        },
        voice: {
          provider: voiceProvider || "11labs",
          voiceId: voiceId || "paula"
        },
        firstMessage: "Hello! This is a test call from UR Dispensary AI assistant. Can you hear me clearly?",
        transcriber: {
          provider: "deepgram",
          model: "nova-2",
          language: "en"
        }
      };

      // Make API request to create outbound call
      const response = await fetch("https://api.vapi.ai/call/phone", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          phoneNumberId: vapiPhoneNumber || undefined, // Optional: use specific VAPI phone number
          customer: {
            number: testPhoneNumber,
          },
          assistant: testAssistant
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `API Error: ${response.status} ${response.statusText}`);
      }

      const callData = await response.json();
      console.log("✅ Call created successfully:", callData);

      setCallStatus(`✅ Calling ${testPhoneNumber}... Please answer your phone!`);
      toast.success(`AI is calling ${testPhoneNumber}! Answer your phone to test the AI assistant.`, {
        duration: 10000
      });

      // Auto-end the modal after showing success (user can manually close too)
      setTimeout(() => {
        if (isTestCallActive) {
          setCallStatus("✅ Call initiated successfully! Check your phone.");
          setIsTestCallActive(false);
        }
      }, 5000);

    } catch (error: any) {
      console.error("❌ Error in handleStartTestCall:", error);
      
      setCallStatus("❌ Failed to initiate call");
      setIsTestCallActive(false);
      
      // Provide more helpful error messages
      let errorMessage = "Failed to start test call.";
      
      if (error?.message) {
        if (error.message.includes("Unauthorized") || error.message.includes("401")) {
          errorMessage = "Invalid VAPI Private API Key! Please check your key and try again.";
        } else if (error.message.includes("phone") || error.message.includes("number")) {
          errorMessage = "Invalid phone number format. Use E.164 format: +61412345678";
        } else if (error.message.includes("phoneNumberId")) {
          errorMessage = "No VAPI phone number configured. Please add a phone number in your VAPI dashboard.";
        } else if (error.message.includes("network") || error.message.includes("fetch")) {
          errorMessage = "Network error. Please check your internet connection.";
        } else {
          errorMessage = `Error: ${error.message}`;
        }
      }
      
      toast.error(errorMessage, { duration: 6000 });
      console.log("Displayed error to user:", errorMessage);
    }
  };

  const handleStartDemoCall = () => {
    setShowTestModal(true);
    setIsTestCallActive(true);
    setCallStatus("🎭 Running in DEMO MODE (No VAPI keys configured)");
    
    toast.info("Demo Mode: Simulating AI call flow without real VAPI connection");

    // Simulate call flow
    setTimeout(() => {
      setCallStatus("✅ Demo: AI Assistant says: 'Hello! This is the UR Dispensary AI assistant...'");
    }, 2000);

    setTimeout(() => {
      setCallStatus("🗣️ Demo: AI is asking about your age verification...");
    }, 5000);

    setTimeout(() => {
      setCallStatus("✅ Demo: AI is asking about allergies...");
    }, 8000);

    setTimeout(() => {
      setCallStatus("💬 Demo: AI is asking about mental health history...");
    }, 11000);

    setTimeout(() => {
      setCallStatus("✅ Demo: Pre-screening complete! Call would end here.");
      toast.success("Demo completed! Configure real VAPI keys to test with actual AI.");
      setIsTestCallActive(false);
    }, 14000);
  };

  const handleEndTestCall = () => {
    if (vapi) {
      vapi.stop();
      setIsTestCallActive(false);
      setCallStatus("Call ended");
      toast.info("Test call ended");
    }
  };

  const handleCloseTestModal = () => {
    if (isTestCallActive) {
      handleEndTestCall();
    }
    setShowTestModal(false);
    setCallStatus("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <button
              onClick={() => navigate("/dashboard")}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Dashboard
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Settings className="w-8 h-8 text-purple-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">VAPI AI Configuration</h1>
              <p className="text-gray-600">
                Configure VAPI AI settings for pre-screening calls
              </p>
            </div>

            {/* Info Banner */}
            <div className="bg-blue-50 border-l-4 border-blue-600 p-4 mb-8">
              <div className="flex gap-3">
                <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-blue-900 mb-1">Custom VAPI Assistant</h3>
                  <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                    <li>
                      Sign up for a VAPI account at{" "}
                      <a
                        href="https://vapi.ai"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline font-semibold"
                      >
                        vapi.ai
                      </a>
                    </li>
                    <li>Get your Public Key and Private API Key from the dashboard</li>
                    <li>No need to create an assistant - we create it dynamically!</li>
                    <li>Enter your credentials below to enable AI pre-screening calls</li>
                  </ol>
                </div>
              </div>
            </div>

            {/* Quick Start Guide */}
            <div className="mb-8">
              <VapiQuickStart />
            </div>

            <form onSubmit={handleSave} className="space-y-6">
              {/* API Credentials */}
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <Key className="w-6 h-6 text-purple-600" />
                  <h2 className="text-xl font-semibold text-gray-800">API Credentials</h2>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Public Key
                    </label>
                    <input
                      type="text"
                      value={publicKey}
                      onChange={(e) => setPublicKey(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono text-sm"
                      placeholder="Enter your VAPI public key..."
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Your VAPI public key (safe to use in frontend code)
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Private API Key <span className="text-red-600 font-semibold">(Optional - for server-side)</span>
                    </label>
                    <input
                      type="password"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono text-sm"
                      placeholder="Enter your VAPI private key (optional)..."
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Your VAPI private API key (for server-side API calls like scheduling)
                    </p>
                  </div>

                  <div className="bg-blue-50 border-l-4 border-blue-600 p-4">
                    <div className="flex gap-2">
                      <Info className="w-5 h-5 text-blue-600 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-blue-900 mb-1">How to get your VAPI keys:</p>
                        <ol className="text-xs text-blue-800 space-y-1 list-decimal list-inside">
                          <li>Go to <a href="https://vapi.ai/dashboard" target="_blank" rel="noopener noreferrer" className="underline font-semibold">vapi.ai/dashboard</a></li>
                          <li>Navigate to the "API Keys" or "Settings" section</li>
                          <li>Copy your Public Key (used for web SDK)</li>
                          <li>Copy your Private Key (used for API calls) - optional</li>
                        </ol>
                      </div>
                    </div>
                  </div>

                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <p className="text-xs text-green-800">
                      <strong>✓ Custom Assistant:</strong> The assistant is created dynamically with custom configuration for each patient call. No pre-configured assistant ID needed!
                    </p>
                  </div>
                </div>
              </div>

              {/* Voice Settings */}
              <div className="pt-6 border-t">
                <div className="flex items-center gap-3 mb-4">
                  <Phone className="w-6 h-6 text-purple-600" />
                  <h2 className="text-xl font-semibold text-gray-800">Voice & Phone Settings</h2>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Voice Provider
                    </label>
                    <select
                      value={voiceProvider}
                      onChange={(e) => setVoiceProvider(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="11labs">ElevenLabs</option>
                      <option value="playht">PlayHT</option>
                      <option value="deepgram">Deepgram</option>
                      <option value="azure">Azure</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Voice ID
                    </label>
                    <input
                      type="text"
                      value={voiceId}
                      onChange={(e) => setVoiceId(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="paula"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      The voice ID from your provider (e.g., "paula" for ElevenLabs)
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      VAPI Phone Number ID <span className="text-gray-500 font-normal">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      value={vapiPhoneNumber}
                      onChange={(e) => setVapiPhoneNumber(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono text-sm"
                      placeholder="Leave empty to use default VAPI phone number"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Optional: Your specific VAPI phone number ID from the dashboard. This number will be used for all pre-screening calls to patients.
                    </p>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-xs text-blue-800">
                      <strong>📞 Phone Number Setup:</strong> To get a phone number ID, go to{" "}
                      <a href="https://vapi.ai/dashboard" target="_blank" rel="noopener noreferrer" className="underline font-semibold">
                        vapi.ai/dashboard
                      </a>{" "}
                      → Phone Numbers → Purchase or import a phone number, then copy its ID here.
                    </p>
                  </div>
                </div>
              </div>

              {/* Pre-Screening Questions Preview */}
              <div className="pt-6 border-t">
                <div className="flex items-center gap-3 mb-4">
                  <MessageSquare className="w-6 h-6 text-purple-600" />
                  <h2 className="text-xl font-semibold text-gray-800">
                    Pre-Screening Questions
                  </h2>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="text-sm text-gray-700 mb-3">
                    The AI assistant will ask the following questions:
                  </p>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li className="flex items-start gap-2">
                      <span className="text-purple-600">•</span>
                      <span>Age verification (must be 18+)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-purple-600">•</span>
                      <span>Known allergies to medications</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-purple-600">•</span>
                      <span>Mental health history and current treatment</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-purple-600">•</span>
                      <span>Additional concerns to discuss with the doctor</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-purple-600">•</span>
                      <span>Appointment confirmation</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Assistant Configuration Preview */}
              <div className="pt-6 border-t">
                <VapiAssistantPreview
                  patientName="Sarah Johnson"
                  appointmentDate="2026-03-25"
                  appointmentTime="2:00 PM"
                  practitionerName="Dr. Michael Chen"
                />
              </div>

              {/* SMS Notification Preview */}
              <div className="pt-6 border-t">
                <SMSNotificationPreview phoneNumber={vapiPhoneNumber} />
              </div>

              {/* Save Button */}
              <div className="pt-6 border-t">
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors"
                >
                  <Save className="w-5 h-5" />
                  Save VAPI Settings
                </button>
              </div>
            </form>

            {/* Test AI Call Button */}
            <div className="mt-6 pt-6 border-t">
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
                    <PlayCircle className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">Test AI Phone Call</h3>
                    <p className="text-sm text-gray-600">
                      {(!apiKey || apiKey.trim() === "") 
                        ? "Demo Mode - No VAPI keys needed" 
                        : "Real phone call with VAPI AI"}
                    </p>
                  </div>
                </div>
                
                {(!apiKey || apiKey.trim() === "") ? (
                  <>
                    <p className="text-xs text-gray-600 mb-4">
                      🎭 No VAPI Private API Key configured - this will run a demo simulation showing how the AI call would work.
                    </p>
                    <button
                      type="button"
                      onClick={handleStartTestCall}
                      disabled={isTestCallActive}
                      className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                    >
                      <PlayCircle className="w-5 h-5" />
                      {isTestCallActive ? "Call in Progress..." : "Start Demo (No Keys Required)"}
                    </button>
                  </>
                ) : (
                  <>
                    <div className="space-y-3 mb-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Your Phone Number (to receive test call)
                        </label>
                        <input
                          type="tel"
                          value={testPhoneNumber}
                          onChange={(e) => setTestPhoneNumber(e.target.value)}
                          placeholder="+61412345678"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm font-mono"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Use E.164 format: +61412345678 (country code + number)
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          VAPI Phone Number ID (Optional)
                        </label>
                        <input
                          type="text"
                          value={vapiPhoneNumber}
                          onChange={(e) => setVapiPhoneNumber(e.target.value)}
                          placeholder="Leave empty to use default VAPI number"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm font-mono"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Optional: Specific VAPI phone number ID from your dashboard
                        </p>
                      </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                      <p className="text-xs text-blue-800">
                        <strong>📞 How it works:</strong> VAPI will call your phone number using their AI system. 
                        Answer the call to test the pre-screening conversation!
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleStartTestCall}
                      disabled={isTestCallActive}
                      className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                    >
                      <PlayCircle className="w-5 h-5" />
                      {isTestCallActive ? "Initiating Call..." : "Start Real Phone Call"}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Test Call Modal */}
          {showTestModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
                <div className="text-center mb-6">
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${
                    isTestCallActive ? 'bg-green-100 animate-pulse' : 'bg-gray-100'
                  }`}>
                    {isTestCallActive ? (
                      <Phone className="w-10 h-10 text-green-600" />
                    ) : (
                      <PhoneOff className="w-10 h-10 text-gray-600" />
                    )}
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">
                    {isTestCallActive ? "Calling Your Phone..." : "Test Call"}
                  </h2>
                  <p className="text-gray-600 text-sm">
                    {callStatus || "Ready to initiate call"}
                  </p>
                </div>

                {isTestCallActive && !callStatus.includes("Demo") && (
                  <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4 mb-6">
                    <p className="text-sm text-green-800">
                      <strong>📞 Answer your phone!</strong> The AI assistant will introduce itself and ask you 
                      pre-screening questions. Speak clearly and naturally.
                    </p>
                  </div>
                )}

                {isTestCallActive && callStatus.includes("Demo") && (
                  <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-6">
                    <p className="text-sm text-blue-800">
                      <strong>🎭 Demo Mode:</strong> Showing how the AI call flow works. 
                      Add your VAPI Private API Key to test with real phone calls!
                    </p>
                  </div>
                )}

                <div className="space-y-3">
                  <button
                    onClick={handleCloseTestModal}
                    className="w-full flex items-center justify-center gap-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-lg transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Additional Information */}
          <div className="mt-6 space-y-4">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                <strong>Security Note:</strong> In production, API keys should be stored
                securely on your backend server, not in the frontend. This demo stores them
                in localStorage for demonstration purposes only.
              </p>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-sm text-green-800">
                <strong>How it works:</strong> VAPI will automatically call patients 15
                minutes before their appointment, conduct the pre-screening, and send a
                summary to the doctor via your Salesforce integration.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}