import { useState } from "react";
import { X, Calendar as CalendarIcon, Clock, Check } from "lucide-react";
import { DayPicker } from "react-day-picker";
import { format, parse } from "date-fns";
import "react-day-picker/dist/style.css";
import { toast } from "sonner";
import { CustomCallScheduler } from "./CustomCallScheduler";
import { rescheduleVapiCall } from "../services/rescheduleVapiCall";

interface Appointment {
  id: string;
  practitioner: string;
  practitionerId: string;
  date: string;
  time: string;
  reason: string;
  additionalDetails?: string;
  includeAICall?: boolean;
  customCallTime?: string | null;
  status: string;
}

interface RescheduleAppointmentProps {
  appointment: Appointment;
  onClose: () => void;
  onUpdate: () => void;
}

// Available time slots
const timeSlots = [
  "9:00 AM",
  "9:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "12:00 PM",
  "12:30 PM",
  "1:00 PM",
  "1:30 PM",
  "2:00 PM",
  "2:30 PM",
  "3:00 PM",
  "3:30 PM",
  "4:00 PM",
  "4:30 PM",
  "5:00 PM",
  "5:30 PM",
];

export function RescheduleAppointment({
  appointment,
  onClose,
  onUpdate,
}: RescheduleAppointmentProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(() => {
    try {
      return parse(appointment.date, "MMMM dd, yyyy", new Date());
    } catch {
      return new Date();
    }
  });
  const [selectedTime, setSelectedTime] = useState(appointment.time);
  const [includeAICall, setIncludeAICall] = useState(appointment.includeAICall ?? true);
  const [customCallTime, setCustomCallTime] = useState<Date | null>(null);
  const [customCallTimeStr, setCustomCallTimeStr] = useState(appointment.customCallTime || "");

  const handleSave = () => {
    if (!selectedDate || !selectedTime) {
      toast.error("Please select both date and time");
      return;
    }

    const newDate = format(selectedDate, "MMMM dd, yyyy");
    const newTime = selectedTime;

    // Update appointment in localStorage
    const existingAppointments = localStorage.getItem("appointments");
    if (existingAppointments) {
      const appointments = JSON.parse(existingAppointments);
      const index = appointments.findIndex((apt: Appointment) => apt.id === appointment.id);
      
      if (index !== -1) {
        appointments[index] = {
          ...appointments[index],
          date: newDate,
          time: newTime,
          includeAICall,
          customCallTime: customCallTimeStr || null,
        };
        
        localStorage.setItem("appointments", JSON.stringify(appointments));
        
        // Reschedule the VAPI call if AI call is enabled
        if (includeAICall) {
          rescheduleVapiCall(
            appointment.id,
            newDate,
            newTime,
            customCallTimeStr || undefined
          );
          toast.success("Appointment and AI call rescheduled successfully!");
        } else {
          toast.success("Appointment rescheduled successfully!");
        }
        
        onUpdate();
        onClose();
      }
    }
  };

  const handleCallScheduleChange = (callDate: Date, callTime: string) => {
    setCustomCallTime(callDate);
    setCustomCallTimeStr(callTime);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">Reschedule Appointment</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Current Appointment Info */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-200">
            <h3 className="font-semibold text-gray-800 mb-2">Current Appointment</h3>
            <div className="space-y-1 text-sm text-gray-700">
              <p><strong>Practitioner:</strong> {appointment.practitioner}</p>
              <p><strong>Date:</strong> {appointment.date}</p>
              <p><strong>Time:</strong> {appointment.time}</p>
              <p><strong>Reason:</strong> {appointment.reason}</p>
            </div>
          </div>

          {/* Date Selection */}
          <div>
            <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-blue-600" />
              Select New Date
            </h3>
            <div className="flex justify-center border rounded-lg p-4">
              <DayPicker
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                disabled={{ before: new Date() }}
                modifiersClassNames={{
                  selected: "bg-blue-600 text-white rounded-lg",
                  today: "font-bold text-blue-600",
                }}
              />
            </div>
          </div>

          {/* Time Selection */}
          {selectedDate && (
            <div>
              <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-600" />
                Select New Time
              </h3>
              <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                {timeSlots.map((time) => (
                  <button
                    key={time}
                    onClick={() => setSelectedTime(time)}
                    className={`px-3 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                      selectedTime === time
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-gray-200 hover:border-blue-300 hover:bg-blue-50"
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* AI Call Scheduling */}
          {selectedDate && selectedTime && (
            <div>
              <h3 className="font-semibold text-gray-800 mb-3">AI Pre-Screening Call</h3>
              <CustomCallScheduler
                appointmentDate={selectedDate}
                appointmentTime={selectedTime}
                onScheduleChange={handleCallScheduleChange}
                includeAICall={includeAICall}
                onToggleAICall={setIncludeAICall}
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 border-2 border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!selectedDate || !selectedTime}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Check className="w-5 h-5" />
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}