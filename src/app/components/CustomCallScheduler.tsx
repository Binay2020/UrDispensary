import { useState } from "react";
import { Phone, Calendar, Clock, Info, AlertCircle } from "lucide-react";
import { format, subMinutes, addMinutes, setHours, setMinutes, isBefore, differenceInMinutes, isValid } from "date-fns";

interface CustomCallSchedulerProps {
  appointmentDate: Date;
  appointmentTime: string;
  onScheduleChange: (callDate: Date, callTime: string) => void;
  includeAICall: boolean;
  onToggleAICall: (include: boolean) => void;
}

export function CustomCallScheduler({
  appointmentDate,
  appointmentTime,
  onScheduleChange,
  includeAICall,
  onToggleAICall,
}: CustomCallSchedulerProps) {
  const [customSchedule, setCustomSchedule] = useState(false);
  const [selectedCallDate, setSelectedCallDate] = useState<Date | null>(null);
  const [selectedCallTime, setSelectedCallTime] = useState("");
  const [useExactTime, setUseExactTime] = useState(false);
  const [exactHour, setExactHour] = useState("12");
  const [exactMinute, setExactMinute] = useState("00");
  const [exactPeriod, setExactPeriod] = useState<"AM" | "PM">("PM");
  const [timeError, setTimeError] = useState("");

  // Parse appointment time to Date object
  const parseAppointmentTime = (timeStr: string): Date | null => {
    try {
      if (!timeStr || !appointmentDate || !isValid(appointmentDate)) {
        return null;
      }

      const [time, period] = timeStr.split(" ");
      if (!time || !period) {
        return null;
      }

      const timeParts = time.split(":");
      if (timeParts.length !== 2) {
        return null;
      }

      const hours = parseInt(timeParts[0]);
      const minutes = parseInt(timeParts[1]);
      
      if (isNaN(hours) || isNaN(minutes)) {
        return null;
      }

      let hour24 = hours;
      
      if (period === "PM" && hours !== 12) {
        hour24 = hours + 12;
      } else if (period === "AM" && hours === 12) {
        hour24 = 0;
      }
      
      const result = setMinutes(setHours(new Date(appointmentDate), hour24), minutes);
      return isValid(result) ? result : null;
    } catch (error) {
      console.error("Error parsing appointment time:", error);
      return null;
    }
  };

  // Calculate default call time (15 minutes before appointment)
  const appointmentDateTime = parseAppointmentTime(appointmentTime);
  const defaultCallTime = appointmentDateTime ? subMinutes(appointmentDateTime, 15) : null;

  // Generate available call times (from 15 minutes before to 2 hours before)
  const generateCallTimeOptions = () => {
    const options: { label: string; value: Date }[] = [];
    
    if (!appointmentDateTime || !isValid(appointmentDateTime)) {
      return options;
    }

    const intervals = [15, 30, 45, 60, 90, 120]; // minutes before appointment

    intervals.forEach((mins) => {
      try {
        const callTime = subMinutes(appointmentDateTime, mins);
        if (isValid(callTime) && !isBefore(callTime, new Date())) {
          options.push({
            label: `${mins} minutes before (${format(callTime, "h:mm a")})`,
            value: callTime,
          });
        }
      } catch (error) {
        console.error("Error generating call time option:", error);
      }
    });

    return options;
  };

  const callTimeOptions = generateCallTimeOptions();

  const handleCustomTimeSelect = (option: { label: string; value: Date }) => {
    setSelectedCallDate(option.value);
    setSelectedCallTime(format(option.value, "h:mm a"));
    setUseExactTime(false);
    setTimeError("");
    onScheduleChange(option.value, format(option.value, "h:mm a"));
  };

  const validateAndSetExactTime = () => {
    if (!appointmentDateTime || !isValid(appointmentDateTime)) {
      setTimeError("Invalid appointment date/time");
      return;
    }

    try {
      // Parse exact time
      let hour24 = parseInt(exactHour);
      if (exactPeriod === "PM" && hour24 !== 12) {
        hour24 = hour24 + 12;
      } else if (exactPeriod === "AM" && hour24 === 12) {
        hour24 = 0;
      }

      const exactCallTime = setMinutes(
        setHours(new Date(appointmentDate), hour24),
        parseInt(exactMinute)
      );

      if (!isValid(exactCallTime)) {
        setTimeError("Invalid time selected");
        return;
      }

      // Validate: must be at least 10 minutes before appointment
      const minutesDiff = differenceInMinutes(appointmentDateTime, exactCallTime);
      
      if (minutesDiff < 10) {
        setTimeError("Call time must be at least 10 minutes before appointment");
        return;
      }

      // Validate: must be in the future
      if (isBefore(exactCallTime, new Date())) {
        setTimeError("Call time must be in the future");
        return;
      }

      // Validate: must be before appointment
      if (!isBefore(exactCallTime, appointmentDateTime)) {
        setTimeError("Call time must be before appointment");
        return;
      }

      setTimeError("");
      setSelectedCallDate(exactCallTime);
      setSelectedCallTime(format(exactCallTime, "h:mm a"));
      onScheduleChange(exactCallTime, format(exactCallTime, "h:mm a"));
    } catch (error) {
      console.error("Error validating exact time:", error);
      setTimeError("Error setting time. Please try again.");
    }
  };

  // If appointment date/time is invalid, show error message
  if (!appointmentDateTime || !isValid(appointmentDateTime)) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <div className="flex gap-2">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <div>
            <p className="font-semibold text-red-800">Invalid Appointment Date/Time</p>
            <p className="text-sm text-red-700">
              Please select a valid appointment date and time to configure the AI call.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* AI Call Toggle */}
      <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border-2 border-blue-200">
        <input
          type="checkbox"
          id="includeAICall"
          checked={includeAICall}
          onChange={(e) => onToggleAICall(e.target.checked)}
          className="mt-1 w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
        />
        <div className="flex-1">
          <label
            htmlFor="includeAICall"
            className="font-semibold text-gray-800 cursor-pointer flex items-center gap-2"
          >
            <Phone className="w-5 h-5 text-blue-600" />
            Include AI Pre-Screening Call
          </label>
          <p className="text-sm text-gray-600 mt-1">
            Our AI assistant will call you before your appointment to collect health screening information
          </p>
        </div>
      </div>

      {/* Call Scheduling Options */}
      {includeAICall && defaultCallTime && (
        <div className="border-2 border-blue-200 rounded-lg p-5 bg-white">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            When should we call you?
          </h3>

          {/* Default Option */}
          <div className="space-y-3">
            <label className="flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer hover:bg-blue-50 transition-colors has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50">
              <input
                type="radio"
                name="callSchedule"
                checked={!customSchedule}
                onChange={() => {
                  setCustomSchedule(false);
                  setUseExactTime(false);
                  setTimeError("");
                  onScheduleChange(
                    defaultCallTime,
                    format(defaultCallTime, "h:mm a")
                  );
                }}
                className="mt-1 w-5 h-5 text-blue-600"
              />
              <div className="flex-1">
                <div className="font-semibold text-gray-800 mb-1">
                  Standard (Recommended)
                </div>
                <div className="text-sm text-gray-600 mb-2">
                  15 minutes before your appointment
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="flex items-center gap-1 text-blue-700 font-medium">
                    <Calendar className="w-4 h-4" />
                    {format(defaultCallTime, "MMM dd, yyyy")}
                  </div>
                  <div className="flex items-center gap-1 text-blue-700 font-medium">
                    <Clock className="w-4 h-4" />
                    {format(defaultCallTime, "h:mm a")}
                  </div>
                </div>
              </div>
            </label>

            {/* Custom Time Option */}
            <label className="flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer hover:bg-blue-50 transition-colors has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50">
              <input
                type="radio"
                name="callSchedule"
                checked={customSchedule}
                onChange={() => setCustomSchedule(true)}
                className="mt-1 w-5 h-5 text-blue-600"
              />
              <div className="flex-1">
                <div className="font-semibold text-gray-800 mb-1">
                  Choose Custom Time
                </div>
                <div className="text-sm text-gray-600 mb-3">
                  Select a different time for your pre-screening call
                </div>

                {customSchedule && (
                  <div className="space-y-3 pl-0">
                    {/* Preset Options */}
                    {callTimeOptions.length > 0 ? (
                      <div className="space-y-2">
                        {callTimeOptions.map((option, index) => (
                          <button
                            key={index}
                            type="button"
                            onClick={() => handleCustomTimeSelect(option)}
                            className={`w-full text-left px-4 py-2 rounded-lg border-2 transition-all text-sm ${
                              !useExactTime && selectedCallTime === format(option.value, "h:mm a")
                                ? "border-blue-600 bg-blue-50 text-blue-800 font-medium"
                                : "border-gray-200 hover:border-blue-300 hover:bg-blue-50"
                            }`}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-600">No preset times available</p>
                    )}

                    {/* Exact Time Selector */}
                    <div className="pt-3 border-t border-gray-200">
                      <button
                        type="button"
                        onClick={() => setUseExactTime(!useExactTime)}
                        className={`w-full text-left px-4 py-2 rounded-lg border-2 transition-all text-sm font-medium ${
                          useExactTime
                            ? "border-blue-600 bg-blue-50 text-blue-800"
                            : "border-gray-200 hover:border-blue-300 hover:bg-blue-50"
                        }`}
                      >
                        Or set exact time
                      </button>

                      {useExactTime && (
                        <div className="mt-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
                          <p className="text-sm font-medium text-gray-700 mb-3">
                            Set exact call time (must be at least 10 minutes before appointment)
                          </p>
                          <div className="flex items-center gap-2">
                            <select
                              value={exactHour}
                              onChange={(e) => setExactHour(e.target.value)}
                              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                              {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
                                <option key={h} value={h.toString().padStart(2, "0")}>
                                  {h}
                                </option>
                              ))}
                            </select>
                            <span className="text-gray-600">:</span>
                            <select
                              value={exactMinute}
                              onChange={(e) => setExactMinute(e.target.value)}
                              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                              {Array.from({ length: 60 }, (_, i) => i).map((m) => (
                                <option key={m} value={m.toString().padStart(2, "0")}>
                                  {m.toString().padStart(2, "0")}
                                </option>
                              ))}
                            </select>
                            <select
                              value={exactPeriod}
                              onChange={(e) => setExactPeriod(e.target.value as "AM" | "PM")}
                              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                              <option value="AM">AM</option>
                              <option value="PM">PM</option>
                            </select>
                            <button
                              type="button"
                              onClick={validateAndSetExactTime}
                              className="ml-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
                            >
                              Set Time
                            </button>
                          </div>
                          {timeError && (
                            <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700 flex items-center gap-2">
                              <AlertCircle className="w-4 h-4 flex-shrink-0" />
                              {timeError}
                            </div>
                          )}
                          {selectedCallDate && useExactTime && !timeError && (
                            <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded text-sm text-green-700">
                              ✓ Call scheduled for {format(selectedCallDate, "MMM dd")} at {selectedCallTime}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </label>
          </div>

          {/* Info Banner */}
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex gap-2">
              <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-blue-800">
                <p className="font-semibold mb-1">What to expect:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Call duration: 5-7 minutes</li>
                  <li>Questions about age, allergies, medical history</li>
                  <li>Results shared with your doctor before appointment</li>
                  <li>Call must be scheduled at least 10 minutes before appointment</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Warning for early calls */}
          {customSchedule && selectedCallDate && isValid(selectedCallDate) && isBefore(selectedCallDate, addMinutes(new Date(), 30)) && (
            <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex gap-2">
                <AlertCircle className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-yellow-800">
                  <strong>Note:</strong> The selected call time is less than 30 minutes away. 
                  Please ensure you're available to answer the call.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Summary */}
      {includeAICall && defaultCallTime && (
        <div className="bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-200 rounded-lg p-4">
          <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
            <Phone className="w-4 h-4 text-green-600" />
            AI Call Summary
          </h4>
          <div className="space-y-1 text-sm text-gray-700">
            <p>
              <strong>Call Time:</strong>{" "}
              {customSchedule && selectedCallTime
                ? `${format(selectedCallDate!, "MMM dd")} at ${selectedCallTime}`
                : `${format(defaultCallTime, "MMM dd")} at ${format(defaultCallTime, "h:mm a")}`}
            </p>
            <p>
              <strong>Appointment:</strong> {format(appointmentDate, "MMM dd")} at{" "}
              {appointmentTime}
            </p>
            <p className="text-xs text-gray-600 mt-2">
              You'll receive a call from UR Dispensary AI Assistant at the scheduled time
            </p>
          </div>
        </div>
      )}
    </div>
  );
}