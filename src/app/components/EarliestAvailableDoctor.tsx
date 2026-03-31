import { useState, useEffect } from "react";
import { format, addDays, setHours, setMinutes, startOfDay } from "date-fns";
import { Zap, Calendar, Clock, User, ArrowRight } from "lucide-react";
import type { Doctor } from "./DoctorCalendar";

interface EarliestSlot {
  doctor: Doctor;
  date: Date;
  time: string;
}

interface EarliestAvailableDoctorProps {
  doctors: Doctor[];
  onSelect: (doctorId: string, date: Date, time: string) => void;
}

export function EarliestAvailableDoctor({
  doctors,
  onSelect,
}: EarliestAvailableDoctorProps) {
  const [earliestSlots, setEarliestSlots] = useState<EarliestSlot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    findEarliestSlots();
  }, [doctors]);

  const findEarliestSlots = () => {
    setLoading(true);
    const today = startOfDay(new Date());
    const slots: EarliestSlot[] = [];

    // For each doctor, find their earliest available slot
    doctors.forEach((doctor) => {
      let found = false;
      let currentDate = today;
      const maxDays = 60;
      let daysChecked = 0;

      while (!found && daysChecked < maxDays) {
        const dayOfWeek = currentDate.getDay();

        // Check if doctor works on this day
        if (doctor.workingDays.includes(dayOfWeek)) {
          // Generate time slots for this day
          const { start, end } = doctor.workingHours;

          for (let hour = start; hour < end; hour++) {
            const times = [
              format(setMinutes(setHours(new Date(), hour), 0), "h:mm a"),
              format(setMinutes(setHours(new Date(), hour), 30), "h:mm a"),
            ];

            for (const time of times) {
              const dateStr = format(currentDate, "yyyy-MM-dd");
              const isBooked = doctor.bookedSlots.some(
                (slot) => slot.date === dateStr && slot.time === time
              );

              if (!isBooked) {
                slots.push({
                  doctor,
                  date: currentDate,
                  time,
                });
                found = true;
                break;
              }
            }

            if (found) break;
          }
        }

        currentDate = addDays(currentDate, 1);
        daysChecked++;
      }
    });

    // Sort by date/time to show absolute earliest first
    slots.sort((a, b) => {
      const dateCompare = a.date.getTime() - b.date.getTime();
      if (dateCompare !== 0) return dateCompare;
      return a.time.localeCompare(b.time);
    });

    setEarliestSlots(slots);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="border-2 border-purple-200 rounded-xl p-6 bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="flex items-center gap-3 mb-4">
          <Zap className="w-6 h-6 text-purple-600 animate-pulse" />
          <h3 className="text-lg font-semibold text-gray-800">
            Finding Earliest Available Slots...
          </h3>
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white rounded-lg p-4 animate-pulse"
            >
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (earliestSlots.length === 0) {
    return (
      <div className="border-2 border-gray-200 rounded-xl p-6 bg-gray-50">
        <div className="text-center">
          <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 font-medium">No Available Slots</p>
          <p className="text-sm text-gray-500 mt-1">
            Please check back later or select a specific doctor
          </p>
        </div>
      </div>
    );
  }

  const absoluteEarliest = earliestSlots[0];

  return (
    <div className="border-2 border-purple-200 rounded-xl overflow-hidden bg-gradient-to-br from-purple-50 to-blue-50">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <Zap className="w-6 h-6 text-purple-600" />
          <h3 className="text-lg font-semibold text-gray-800">
            Earliest Available Appointments
          </h3>
        </div>

        {/* Highlighted: Absolute Earliest */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl p-5 mb-4 shadow-lg">
          <div className="flex items-start justify-between mb-3">
            <div>
              <div className="inline-block px-3 py-1 bg-white/20 rounded-full text-xs font-semibold mb-2">
                ⚡ Soonest Available
              </div>
              <h4 className="text-xl font-bold mb-1">
                {absoluteEarliest.doctor.name}
              </h4>
              <p className="text-sm text-purple-100">
                {absoluteEarliest.doctor.specialization}
              </p>
            </div>
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <User className="w-6 h-6" />
            </div>
          </div>

          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span className="font-semibold">
                {format(absoluteEarliest.date, "EEE, MMM dd")}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span className="font-semibold">{absoluteEarliest.time}</span>
            </div>
          </div>

          <button
            onClick={() =>
              onSelect(
                absoluteEarliest.doctor.id,
                absoluteEarliest.date,
                absoluteEarliest.time
              )
            }
            className="w-full bg-white text-purple-600 font-semibold py-3 px-4 rounded-lg hover:bg-purple-50 transition-colors flex items-center justify-center gap-2"
          >
            Book This Slot
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Other Early Slots */}
        {earliestSlots.slice(1, 4).length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700 mb-2">
              Other Early Options:
            </p>
            {earliestSlots.slice(1, 4).map((slot, index) => (
              <div
                key={index}
                className="bg-white rounded-lg p-4 border border-gray-200 hover:border-purple-300 hover:shadow-md transition-all cursor-pointer"
                onClick={() =>
                  onSelect(slot.doctor.id, slot.date, slot.time)
                }
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h5 className="font-semibold text-gray-800 mb-1">
                      {slot.doctor.name}
                    </h5>
                    <p className="text-xs text-gray-600 mb-2">
                      {slot.doctor.specialization}
                    </p>
                    <div className="flex items-center gap-3 text-sm">
                      <div className="flex items-center gap-1 text-gray-600">
                        <Calendar className="w-3 h-3" />
                        <span>{format(slot.date, "MMM dd")}</span>
                      </div>
                      <div className="flex items-center gap-1 text-gray-600">
                        <Clock className="w-3 h-3" />
                        <span>{slot.time}</span>
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-400" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-purple-100 px-6 py-3 border-t border-purple-200">
        <p className="text-xs text-purple-800">
          💡 <strong>Smart Booking:</strong> These are the earliest available
          appointments across all practitioners
        </p>
      </div>
    </div>
  );
}
