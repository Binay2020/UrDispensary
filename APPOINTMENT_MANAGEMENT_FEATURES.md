# Appointment Management & Prescription Features

## Overview
This document describes the new features added to the UR Dispensary application for appointment rescheduling, exact AI call time selection, prescription management, and appointment completion.

## New Features

### 1. Appointment Rescheduling for Patients

**Component:** `/src/app/components/RescheduleAppointment.tsx`

**Features:**
- Full-screen modal for rescheduling appointments
- Interactive calendar (using react-day-picker) for selecting new dates
- Time slot selection grid
- AI call scheduling integration
- Updates appointment in localStorage
- Only available for "upcoming" appointments

**How it works:**
1. Patient clicks "Reschedule" button on any upcoming appointment in the dashboard
2. Modal opens showing current appointment details
3. Patient selects new date using calendar (disabled dates before today)
4. Patient selects new time from available slots
5. Patient can customize AI call timing
6. Changes are saved to localStorage and reflected immediately

**Location in UI:**
- Patient Dashboard → Appointments section → "Reschedule" button on each upcoming appointment

---

### 2. Exact AI Call Time Selection

**Component:** `/src/app/components/CustomCallScheduler.tsx` (Enhanced)

**Features:**
- **Preset options:** 15, 30, 45, 60, 90, 120 minutes before appointment
- **Exact time selector:** Hour, minute, and AM/PM selection
- **10-minute minimum validation:** Ensures call is at least 10 minutes before appointment
- **Real-time validation:** Checks if time is in the future and before appointment
- **Error messages:** Clear feedback for invalid time selections
- **Visual confirmation:** Green success message when valid time is set

**Validation Rules:**
1. Call time must be at least 10 minutes before appointment
2. Call time must be in the future
3. Call time must be before the appointment time

**How to use:**
1. During appointment booking or rescheduling
2. Enable "Include AI Pre-Screening Call"
3. Choose "Choose Custom Time"
4. Select from preset intervals OR click "Or set exact time"
5. Use dropdowns to select hour (1-12), minute (00-59), and period (AM/PM)
6. Click "Set Time" to validate and confirm

**Location in UI:**
- Book Appointment page → Step 5 (Confirm)
- Reschedule Appointment modal → AI Pre-Screening Call section

---

### 3. Prescription Management for Doctors

**Component:** `/src/app/components/PrescriptionForm.tsx`

**Features:**
- Add multiple medications to a prescription
- Each medication includes:
  - Name (required)
  - Dosage (required)
  - Frequency (required)
  - Duration (optional)
  - Special instructions (optional)
- Remove medications before saving
- Saves to localStorage with appointment ID
- Automatically marks appointment as having prescription
- Cannot edit after appointment is completed

**Prescription Data Structure:**
```typescript
{
  appointmentId: string;
  patientName: string;
  medications: [
    {
      id: string;
      name: string;
      dosage: string;
      frequency: string;
      duration: string;
      instructions: string;
    }
  ];
  prescribedAt: ISO date string;
  prescribedBy: string;
}
```

**Storage:**
- `localStorage` key: `prescription_{appointmentId}`
- Appointment updated with `hasPrescription: true`

**Location in UI:**
- Doctor Dashboard → Select appointment → Prescription section

---

### 4. Complete Appointment for Doctors

**Feature:** Doctor Dashboard completion workflow

**Features:**
- Mark appointments as completed
- Requires prescription to be issued first
- Updates appointment status to "completed"
- Records completion timestamp
- Prevents further editing of notes and prescriptions
- Visual indicators for completed appointments

**Workflow:**
1. Doctor views appointment details
2. Doctor adds clinical notes (optional)
3. Doctor issues prescription (required)
4. Doctor clicks "Complete Appointment"
5. System validates prescription exists
6. Appointment status changes to "completed"
7. Appointment marked with timestamp

**Validation:**
- Cannot complete without issuing a prescription
- Shows error toast if prescription missing

**Location in UI:**
- Doctor Dashboard → Select appointment → Bottom of detail panel

---

### 5. Patient Prescriptions Page

**Component:** `/src/app/pages/Prescriptions.tsx`  
**Route:** `/prescriptions`

**Features:**
- View all issued prescriptions
- Organized by appointment
- Shows medication details (name, dosage, frequency, duration, instructions)
- Displays prescribing doctor and date
- Links back to appointment details
- Download button (placeholder for future implementation)

**Information displayed:**
- Practitioner name
- Appointment date and time
- Prescription issued date
- List of all medications
- Appointment ID
- Prescribing doctor

**Location in UI:**
- Patient Dashboard → "Prescriptions" quick action card
- Navigation: Header link (when implemented)

---

## Data Flow

### Appointment Rescheduling Flow
```
Patient Dashboard
  → Click "Reschedule"
  → RescheduleAppointment modal opens
  → Select new date/time
  → Customize AI call time (optional)
  → Save
  → Update localStorage("appointments")
  → Refresh dashboard
```

### Prescription Flow
```
Doctor Dashboard
  → Select appointment
  → PrescriptionForm component
  → Add medications
  → Save prescription
  → localStorage("prescription_{appointmentId}")
  → Update appointment.hasPrescription = true
  → Patient can view in Prescriptions page
```

### Complete Appointment Flow
```
Doctor Dashboard
  → Select appointment
  → Add clinical notes
  → Issue prescription
  → Click "Complete Appointment"
  → Validate prescription exists
  → Update appointment.status = "completed"
  → Add appointment.completedAt timestamp
  → Disable editing
```

---

## LocalStorage Schema

### Appointments
```json
[
  {
    "id": "APT-1234567890",
    "practitioner": "Dr. Name",
    "practitionerId": "1",
    "date": "March 24, 2026",
    "time": "2:00 PM",
    "reason": "Chronic Pain",
    "additionalDetails": "...",
    "includeAICall": true,
    "customCallTime": "1:40 PM",
    "status": "upcoming" | "completed" | "pending",
    "hasPrescription": true,
    "completedAt": "2026-03-24T14:30:00.000Z",
    "createdAt": "2026-03-23T10:00:00.000Z"
  }
]
```

### Prescription
```json
{
  "appointmentId": "APT-1234567890",
  "patientName": "John Doe",
  "medications": [
    {
      "id": "MED-1234567890",
      "name": "Cannabis Oil",
      "dosage": "10mg",
      "frequency": "Twice daily",
      "duration": "30 days",
      "instructions": "Take with food"
    }
  ],
  "prescribedAt": "2026-03-24T14:00:00.000Z",
  "prescribedBy": "Doctor"
}
```

### Clinical Notes
```
Key: "notes_{appointmentId}"
Value: "Consultation notes as plain text..."
```

---

## UI Components

### New Components Created
1. **RescheduleAppointment.tsx** - Modal for rescheduling appointments
2. **PrescriptionForm.tsx** - Form for creating prescriptions
3. **Prescriptions.tsx** - Page for viewing all prescriptions

### Enhanced Components
1. **CustomCallScheduler.tsx** - Added exact time selection with validation
2. **Dashboard.tsx** - Added reschedule buttons and prescription count
3. **DoctorDashboard.tsx** - Added prescription form and complete appointment

---

## Future Enhancements

### Suggested Improvements
1. **Email notifications** when appointment is rescheduled
2. **SMS reminders** for AI call timing
3. **PDF generation** for prescriptions
4. **Print functionality** for prescriptions
5. **Prescription refill requests**
6. **Appointment cancellation** with reason
7. **Doctor availability calendar** sync
8. **Multi-timezone support** for AI call scheduling
9. **Prescription history tracking**
10. **Drug interaction warnings**

---

## Technical Notes

### Dependencies Used
- `react-day-picker` - Calendar component for date selection
- `date-fns` - Date manipulation and formatting
- `sonner` - Toast notifications
- `lucide-react` - Icons

### Validation Rules
1. **Reschedule:** Cannot select dates in the past
2. **AI Call Time:** Must be 10-120 minutes before appointment
3. **Prescription:** At least one medication required
4. **Complete Appointment:** Prescription must exist

### Accessibility
- Keyboard navigation supported
- ARIA labels on interactive elements
- Clear error messages
- Visual feedback for actions

---

## Testing Checklist

### Appointment Rescheduling
- [ ] Can reschedule upcoming appointments
- [ ] Cannot reschedule completed appointments
- [ ] Date picker shows only future dates
- [ ] Time slots update when date changes
- [ ] AI call time recalculates correctly
- [ ] Changes persist after page refresh

### AI Call Time Selection
- [ ] Preset times display correctly
- [ ] Exact time selector validates 10-minute minimum
- [ ] Error messages show for invalid times
- [ ] Success message shows for valid times
- [ ] Selected time displays in summary

### Prescription Management
- [ ] Can add multiple medications
- [ ] Can remove medications before saving
- [ ] Required fields validation works
- [ ] Prescription saves correctly
- [ ] Appointment shows prescription badge
- [ ] Cannot edit after completion

### Complete Appointment
- [ ] Cannot complete without prescription
- [ ] Shows error toast when prescription missing
- [ ] Status updates to "completed"
- [ ] Timestamp recorded correctly
- [ ] Completed appointments show in list
- [ ] Cannot edit after completion

---

## Support

For questions or issues related to these features, please refer to:
- Main documentation: `/README.md`
- VAPI integration: `/VAPI_CUSTOM_IMPLEMENTATION_SUMMARY.md`
- Enhanced booking: `/ENHANCED_BOOKING_FEATURES.md`
