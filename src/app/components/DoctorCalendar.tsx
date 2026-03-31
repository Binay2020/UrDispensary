import { useState } from "react";
import { DayPicker } from "react-day-picker";
import { format, addDays, setHours, setMinutes, isBefore, isAfter, startOfDay } from "date-fns";
import { Clock, CalendarDays, User } from "lucide-react";
import "react-day-picker/dist/style.css";

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  experience: string;
  availability: string;
  image?: string;
  workingDays: number[]; // 0-6 (Sunday-Saturday)
  workingHours: { start: number; end: number }; // 24-hour format
  bookedSlots: { date: string; time: string }[];
}

interface DoctorCalendarProps {
  doctor: Doctor;
  selectedDate: Date | undefined;
  selectedTime: string;
  onDateSelect: (date: Date | undefined) => void;
  onTimeSelect: (time: string) => void;
}

export function DoctorCalendar({
  doctor,
  selectedDate,
  selectedTime,
  onDateSelect,
  onTimeSelect,
}: DoctorCalendarProps) {
  const today = startOfDay(new Date());
  const maxDate = addDays(today, 60); // Book up to 60 days in advance

  // Generate time slots based on doctor's working hours
  const generateTimeSlots = (date: Date | undefined) => {
    if (!date) return [];

    const slots: string[] = [];
    const { start, end } = doctor.workingHours;

    for (let hour = start; hour < end; hour++) {
      // Generate slots every 30 minutes
      const slot1 = format(setMinutes(setHours(new Date(), hour), 0), "h:mm a");
      const slot2 = format(setMinutes(setHours(new Date(), hour), 30), "h:mm a");
      slots.push(slot1);
      if (hour < end - 1 || (hour === end - 1 && 30 < 60)) {
        slots.push(slot2);
      }
    }

    return slots;
  };

  // Check if a time slot is booked
  const isSlotBooked = (date: Date | undefined, time: string) => {
    if (!date) return false;
    const dateStr = format(date, "yyyy-MM-dd");
    return doctor.bookedSlots.some(
      (slot) => slot.date === dateStr && slot.time === time
    );
  };

  // Filter working days for the calendar
  const disabledDays = (date: Date) => {
    const dayOfWeek = date.getDay();
    const isPastDate = isBefore(date, today);
    const isTooFar = isAfter(date, maxDate);
    const isWorkingDay = doctor.workingDays.includes(dayOfWeek);

    return isPastDate || isTooFar || !isWorkingDay;
  };

  const timeSlots = generateTimeSlots(selectedDate);
  const availableSlots = timeSlots.filter(
    (time) => !isSlotBooked(selectedDate, time)
  );

  return (
    <div className="space-y-6">
      {/* Doctor Info */}
      <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg border border-blue-200">
        <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
          <User className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-800">{doctor.name}</h3>
          <p className="text-sm text-gray-600">{doctor.specialization}</p>
        </div>
      </div>

      {/* Calendar */}
      <div className="border border-gray-300 rounded-lg p-4 bg-white">
        <div className="flex items-center gap-2 mb-4">
          <CalendarDays className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-gray-800">Select Date</h3>
        </div>
        <DayPicker
          mode="single"
          selected={selectedDate}
          onSelect={onDateSelect}
          disabled={disabledDays}
          className="rounded-md border-0"
          classNames={{
            day_button: "w-10 h-10 p-0 font-normal aria-selected:opacity-100",
            selected:
              "bg-green-600 text-white hover:bg-green-600 hover:text-white focus:bg-green-600 focus:text-white",
            today: "bg-blue-100 text-blue-900 font-semibold",
            disabled: "text-gray-300 opacity-50",
            outside: "text-gray-400 opacity-50",
          }}
        />
      </div>

      {/* Time Slots */}
      {selectedDate && (
        <div className="border border-gray-300 rounded-lg p-4 bg-white">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-gray-800">
              Available Times - {format(selectedDate, "MMMM dd, yyyy")}
            </h3>
          </div>

          {availableSlots.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
              {availableSlots.map((time) => (
                <button
                  key={time}
                  onClick={() => onTimeSelect(time)}
                  className={`px-4 py-2 rounded-lg border-2 transition-all text-sm font-medium ${
                    selectedTime === time
                      ? "border-green-600 bg-green-50 text-green-800"
                      : "border-gray-200 hover:border-green-300 hover:bg-green-50"
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600">No available slots for this date</p>
              <p className="text-sm text-gray-500 mt-1">
                Please select a different date
              </p>
            </div>
          )}

          {timeSlots.length > 0 && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-xs text-blue-800">
                <strong>{availableSlots.length}</strong> of{" "}
                <strong>{timeSlots.length}</strong> slots available
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}