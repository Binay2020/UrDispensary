import { useState } from "react";
import { ChevronDown, ChevronUp, ExternalLink, CheckCircle, Circle } from "lucide-react";

export function VapiQuickStart() {
  const [expanded, setExpanded] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const steps = [
    {
      title: "Create a VAPI Account",
      description: "Sign up for a free account at vapi.ai",
      action: (
        <a
          href="https://vapi.ai"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-semibold"
        >
          Go to VAPI <ExternalLink className="w-3 h-3" />
        </a>
      ),
    },
    {
      title: "Get Your API Keys",
      description: "Copy your Public Key and Private API Key from VAPI dashboard",
      details: (
        <div className="mt-2 p-3 bg-gray-50 rounded-lg text-xs space-y-1">
          <p><strong>Location:</strong> Settings → API Keys</p>
          <p><strong>Public Key:</strong> Starts with pk_ (safe for frontend)</p>
          <p><strong>Private Key:</strong> Starts with sk_ (use in backend)</p>
          <p className="text-green-700 font-semibold mt-2">✓ No need to create an assistant - we do it automatically!</p>
        </div>
      ),
    },
    {
      title: "Configure This Application",
      description: "Paste your VAPI credentials in the form below",
      details: (
        <div className="mt-2 p-3 bg-gray-50 rounded-lg text-xs">
          <p>Enter Public Key, Private Key, and optionally customize voice settings</p>
        </div>
      ),
    },
    {
      title: "Test the Integration",
      description: "Book a test appointment and try the AI pre-screening call",
      details: (
        <div className="mt-2 p-3 bg-gray-50 rounded-lg text-xs space-y-1">
          <p><strong>Demo Mode:</strong> Test without API keys (simulated)</p>
          <p><strong>Live Mode:</strong> Real calls with configured credentials</p>
        </div>
      ),
    },
  ];

  const toggleStep = (index: number) => {
    if (completedSteps.includes(index)) {
      setCompletedSteps(completedSteps.filter(i => i !== index));
    } else {
      setCompletedSteps([...completedSteps, index]);
    }
  };

  return (
    <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl border-2 border-purple-200 overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-purple-100 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold">
            ?
          </div>
          <div className="text-left">
            <h3 className="font-semibold text-gray-800">Quick Start Guide</h3>
            <p className="text-sm text-gray-600">
              {completedSteps.length}/{steps.length} steps completed
            </p>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="w-5 h-5 text-gray-600" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-600" />
        )}
      </button>

      {expanded && (
        <div className="p-4 pt-0 space-y-3">
          {steps.map((step, index) => (
            <div
              key={index}
              className="bg-white rounded-lg p-4 border-2 border-gray-200 hover:border-purple-300 transition-colors"
            >
              <div className="flex items-start gap-3">
                <button
                  onClick={() => toggleStep(index)}
                  className="flex-shrink-0 mt-1"
                >
                  {completedSteps.includes(index) ? (
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  ) : (
                    <Circle className="w-6 h-6 text-gray-300" />
                  )}
                </button>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-800 mb-1">
                    {index + 1}. {step.title}
                  </h4>
                  <p className="text-sm text-gray-600 mb-2">{step.description}</p>
                  {step.action && <div className="mt-2">{step.action}</div>}
                  {step.details && <div className="mt-2">{step.details}</div>}
                </div>
              </div>
            </div>
          ))}

          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
            <p className="text-sm text-green-800">
              <strong>💡 Tip:</strong> You can test the integration in demo mode without entering real API keys. Just book an appointment and click "Schedule Pre-Screening Call" to see how it works!
            </p>
          </div>
        </div>
      )}
    </div>
  );
}