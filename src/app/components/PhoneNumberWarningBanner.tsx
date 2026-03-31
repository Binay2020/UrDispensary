import { useState, useEffect } from "react";
import { AlertTriangle, X, Phone } from "lucide-react";
import { isValidE164 } from "../utils/phoneUtils";
import { forceMigration } from "../utils/migratePhoneNumbers";
import { toast } from "sonner";

/**
 * Banner that warns users if their phone numbers are not in valid E.164 format
 * and provides a quick fix button
 */
export function PhoneNumberWarningBanner() {
  const [hasInvalidNumbers, setHasInvalidNumbers] = useState(false);
  const [showBanner, setShowBanner] = useState(true);
  const [isFixing, setIsFixing] = useState(false);

  useEffect(() => {
    checkPhoneNumbers();
  }, []);

  const checkPhoneNumbers = () => {
    let foundInvalid = false;

    try {
      // Check user registration
      const userReg = localStorage.getItem("userRegistration");
      if (userReg) {
        const data = JSON.parse(userReg);
        if (data.phone && !isValidE164(data.phone)) {
          console.warn("⚠️ Invalid phone in user registration:", data.phone);
          foundInvalid = true;
        }
      }

      // Check appointments
      const appointments = localStorage.getItem("appointments");
      if (appointments && !foundInvalid) {
        const apts = JSON.parse(appointments);
        for (const apt of apts) {
          if (apt.patientPhone && !isValidE164(apt.patientPhone)) {
            console.warn("⚠️ Invalid phone in appointment:", apt.patientPhone);
            foundInvalid = true;
            break;
          }
        }
      }

      // Check VAPI calls
      const vapiCalls = localStorage.getItem("scheduledVapiCalls");
      if (vapiCalls && !foundInvalid) {
        const calls = JSON.parse(vapiCalls);
        for (const call of calls) {
          if (call.patientPhone && !isValidE164(call.patientPhone)) {
            console.warn("⚠️ Invalid phone in VAPI call:", call.patientPhone);
            foundInvalid = true;
            break;
          }
        }
      }

      setHasInvalidNumbers(foundInvalid);
    } catch (error) {
      console.error("Error checking phone numbers:", error);
    }
  };

  const handleFixNumbers = async () => {
    setIsFixing(true);
    toast.info("Fixing phone numbers...");

    try {
      const result = forceMigration();

      if (result.success) {
        toast.success(`✅ Fixed ${result.migratedCount} phone number(s)`);
        console.log("Migration details:", result.details);
        setHasInvalidNumbers(false);
        // Force page reload to refresh all components
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        toast.error("Error fixing phone numbers. Check console.");
        console.error("Migration errors:", result.errors);
      }
    } catch (error) {
      toast.error("Error fixing phone numbers");
      console.error("Error:", error);
    } finally {
      setIsFixing(false);
    }
  };

  if (!hasInvalidNumbers || !showBanner) {
    return null;
  }

  return (
    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 rounded-lg shadow-sm">
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-yellow-800 mb-1">
            Phone Number Format Issue Detected
          </h3>
          <p className="text-sm text-yellow-700 mb-3">
            Some phone numbers are not in the correct Australian format (+61). This may cause
            VAPI AI calls to fail. Click below to automatically fix all phone numbers.
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={handleFixNumbers}
              disabled={isFixing}
              className="flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-sm font-medium"
            >
              <Phone className="w-4 h-4" />
              {isFixing ? "Fixing..." : "Fix Phone Numbers Now"}
            </button>
            <button
              onClick={() => setShowBanner(false)}
              className="text-sm text-yellow-700 hover:text-yellow-800 underline"
            >
              Dismiss
            </button>
          </div>
        </div>
        <button
          onClick={() => setShowBanner(false)}
          className="text-yellow-600 hover:text-yellow-800 flex-shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
