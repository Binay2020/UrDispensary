# Bug Fixes

## Issue #1: react-day-picker CSS Import Error

### Error:
```
Failed to resolve import "react-day-picker/style.css" from "app/components/DoctorCalendar.tsx". 
Does the file exist?
```

### Root Cause:
Incorrect CSS file path. The CSS file is located in the `dist` folder of the react-day-picker package.

### Fix:
Changed the import from:
```typescript
import "react-day-picker/style.css";
```

To:
```typescript
import "react-day-picker/dist/style.css";
```

### File Modified:
- `/src/app/components/DoctorCalendar.tsx` - Line 5

### Status:
✅ **Fixed** - The calendar component now properly imports the CSS styling.

---

## Issue #2: react-day-picker Export Error

### Error:
```
SyntaxError: The requested module '/node_modules/.vite/deps/react-day-picker.js?v=26c28913' 
does not provide an export named 'Calendar'
```

### Root Cause:
Incorrect component import name. The react-day-picker v8 exports `DayPicker`, not `Calendar`.

### Fix:
Changed the import from:
```typescript
import { Calendar } from "react-day-picker";
```

To:
```typescript
import { DayPicker } from "react-day-picker";
```

And updated the component usage from `<Calendar ... />` to `<DayPicker ... />`.

### File Modified:
- `/src/app/components/DoctorCalendar.tsx` - Line 2 and Line 102

### Status:
✅ **Fixed** - The calendar component now properly imports and uses the DayPicker component.

---

## Verification

To verify the fix works:
1. Start the dev server: `npm run dev`
2. Navigate to Book Appointment
3. Proceed to Step 4 (Schedule)
4. Calendar should render without errors

---

**Last Updated:** March 23, 2026