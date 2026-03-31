import { useState } from "react";
import { Code, Eye, EyeOff, Copy, Check } from "lucide-react";
import { createCustomAssistantConfig } from "../services/vapiService";
import { toast } from "sonner";

interface VapiAssistantPreviewProps {
  patientName?: string;
  appointmentDate?: string;
  appointmentTime?: string;
  practitionerName?: string;
}

export function VapiAssistantPreview({
  patientName = "John Doe",
  appointmentDate = "2026-03-25",
  appointmentTime = "2:00 PM",
  practitionerName = "Dr. Smith",
}: VapiAssistantPreviewProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  const assistantConfig = createCustomAssistantConfig(
    patientName,
    appointmentDate,
    appointmentTime,
    practitionerName
  );

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(assistantConfig, null, 2));
    setCopied(true);
    toast.success("Assistant configuration copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden">
      <button
        onClick={() => setIsVisible(!isVisible)}
        className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Code className="w-5 h-5 text-purple-600" />
          <span className="font-semibold text-gray-800">
            Custom Assistant Configuration
          </span>
        </div>
        {isVisible ? (
          <EyeOff className="w-5 h-5 text-gray-600" />
        ) : (
          <Eye className="w-5 h-5 text-gray-600" />
        )}
      </button>

      {isVisible && (
        <div className="relative">
          <div className="absolute top-2 right-2 z-10">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-sm rounded-md transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy
                </>
              )}
            </button>
          </div>
          <pre className="p-4 bg-gray-900 text-gray-100 overflow-x-auto text-xs font-mono max-h-96 overflow-y-auto">
            {JSON.stringify(assistantConfig, null, 2)}
          </pre>
        </div>
      )}

      {isVisible && (
        <div className="bg-blue-50 border-t border-blue-200 px-4 py-3">
          <p className="text-xs text-blue-800">
            <strong>💡 Dynamic Assistant:</strong> This configuration is created on-the-fly for
            each call with personalized patient information. No pre-configured assistant ID
            required!
          </p>
        </div>
      )}
    </div>
  );
}
