import { useState } from "react";
import { Phone, RefreshCw, AlertCircle, CheckCircle } from "lucide-react";
import { formatToE164, isValidE164 } from "../utils/phoneUtils";
import { forceMigration } from "../utils/migratePhoneNumbers";
import { toast } from "sonner";

/**
 * Debug component to help diagnose and fix phone number issues
 * This should be removed in production
 */
export function PhoneNumberDebugger() {
  const [showDebugger, setShowDebugger] = useState(false);
  const [phoneNumbers, setPhoneNumbers] = useState<any[]>([]);
  const [isScanning, setIsScanning] = useState(false);

  const scanPhoneNumbers = () => {
    setIsScanning(true);
    const found: any[] = [];

    try {
      // Check user registration
      const userReg = localStorage.getItem("userRegistration");
      if (userReg) {
        const data = JSON.parse(userReg);
        if (data.phone) {
          found.push({
            source: "User Registration",
            original: data.phone,
            formatted: formatToE164(data.phone),
            isValid: isValidE164(data.phone),
          });
        }
      }

      // Check appointments
      const appointments = localStorage.getItem("appointments");
      if (appointments) {
        const apts = JSON.parse(appointments);
        apts.forEach((apt: any, index: number) => {
          if (apt.patientPhone) {
            found.push({
              source: `Appointment ${index + 1} (${apt.id})`,
              original: apt.patientPhone,
              formatted: formatToE164(apt.patientPhone),
              isValid: isValidE164(apt.patientPhone),
            });
          }
        });
      }

      // Check scheduled VAPI calls
      const vapiCalls = localStorage.getItem("scheduledVapiCalls");
      if (vapiCalls) {
        const calls = JSON.parse(vapiCalls);
        calls.forEach((call: any, index: number) => {
          if (call.patientPhone) {
            found.push({
              source: `VAPI Call ${index + 1} (${call.callId})`,
              original: call.patientPhone,
              formatted: formatToE164(call.patientPhone),
              isValid: isValidE164(call.patientPhone),
            });
          }
        });
      }

      // Check medical history
      const medHistory = localStorage.getItem("medicalHistory");
      if (medHistory) {
        const data = JSON.parse(medHistory);
        if (data.emergencyContactPhone) {
          found.push({
            source: "Emergency Contact",
            original: data.emergencyContactPhone,
            formatted: formatToE164(data.emergencyContactPhone),
            isValid: isValidE164(data.emergencyContactPhone),
          });
        }
      }

      setPhoneNumbers(found);
      console.log("📱 Phone numbers found:", found);
    } catch (error) {
      console.error("Error scanning phone numbers:", error);
      toast.error("Error scanning phone numbers");
    } finally {
      setIsScanning(false);
    }
  };

  const handleForceMigration = () => {
    toast.info("Running phone number migration to Australian +61 format...");
    const result = forceMigration();
    
    if (result.success) {
      toast.success(`✅ Migration complete! ${result.migratedCount} phone numbers updated`);
      console.log("Migration details:", result.details);
      if (result.errors.length > 0) {
        console.warn("Migration warnings:", result.errors);
      }
      // Re-scan after migration
      setTimeout(() => scanPhoneNumbers(), 500);
    } else {
      toast.error("Migration had errors! Check console for details");
      console.error("Migration errors:", result.errors);
    }
  };

  const hasInvalidNumbers = phoneNumbers.some(item => !item.isValid);
  const hasWrongCountryCode = phoneNumbers.some(item => 
    item.original.startsWith("+1") && item.original.includes("04")
  );

  if (!showDebugger) {
    return (
      <button
        onClick={() => {
          setShowDebugger(true);
          scanPhoneNumbers();
        }}
        className="fixed bottom-4 right-4 bg-purple-600 text-white p-3 rounded-full shadow-lg hover:bg-purple-700 transition-colors z-50"
        title="Phone Number Debugger"
      >
        <Phone className="w-5 h-5" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 bg-white rounded-lg shadow-2xl p-6 max-w-2xl max-h-96 overflow-y-auto z-50 border border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Phone className="w-5 h-5 text-purple-600" />
          <h3 className="font-semibold text-gray-800">Phone Number Debugger</h3>
        </div>
        <button
          onClick={() => setShowDebugger(false)}
          className="text-gray-500 hover:text-gray-700"
        >
          ✕
        </button>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex gap-2">
          <button
            onClick={scanPhoneNumbers}
            disabled={isScanning}
            className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 text-sm"
          >
            <RefreshCw className={`w-4 h-4 ${isScanning ? "animate-spin" : ""}`} />
            Scan Phone Numbers
          </button>
          <button
            onClick={handleForceMigration}
            className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
          >
            <RefreshCw className="w-4 h-4" />
            Force Migration to +61
          </button>
        </div>
      </div>

      {phoneNumbers.length === 0 ? (
        <div className="text-center text-gray-500 py-4">
          No phone numbers found. Click "Scan Phone Numbers" to check.
        </div>
      ) : (
        <div className="space-y-2">
          <div className="text-sm font-semibold text-gray-700 mb-2">
            Found {phoneNumbers.length} phone number(s):
          </div>
          {phoneNumbers.map((item, index) => (
            <div
              key={index}
              className={`p-3 rounded border ${
                item.isValid ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"
              }`}
            >
              <div className="flex items-start gap-2">
                {item.isValid ? (
                  <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <div className="text-xs font-semibold text-gray-700 mb-1">
                    {item.source}
                  </div>
                  <div className="text-xs text-gray-600 font-mono">
                    <div>Original: {item.original}</div>
                    {item.formatted && item.formatted !== item.original && (
                      <div className="text-green-700">Formatted: {item.formatted}</div>
                    )}
                    <div className={item.isValid ? "text-green-700" : "text-red-700"}>
                      Status: {item.isValid ? "✅ Valid E.164" : "❌ Invalid"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 pt-4 border-t text-xs text-gray-500">
        <p>
          <strong>Expected format:</strong> +61412345678 (Australian mobile)
        </p>
        <p className="mt-1">
          This debugger helps identify phone number formatting issues that may cause VAPI
          errors.
        </p>
      </div>
    </div>
  );
}