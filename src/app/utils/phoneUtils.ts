/**
 * Formats a phone number to E.164 format
 * @param phone - Phone number in any format
 * @param defaultCountryCode - Default country code (default: "61" for Australia)
 * @returns Phone number in E.164 format or null if invalid
 */
export function formatToE164(phone: string, defaultCountryCode: string = "61"): string | null {
  if (!phone) {
    console.warn("formatToE164: Empty phone number provided");
    return null;
  }

  console.log(`📞 formatToE164 input: "${phone}"`);

  // Remove all non-digit characters
  let cleaned = phone.replace(/\D/g, "");

  // If number is empty after cleaning, return null
  if (!cleaned) {
    console.warn(`formatToE164: No digits found in "${phone}"`);
    return null;
  }

  console.log(`📞 Cleaned digits: "${cleaned}" (length: ${cleaned.length})`);

  // CRITICAL FIX: Handle incorrectly formatted numbers with wrong country code
  // e.g., +10422561028 (US code +1 with AU number) → +61422561028
  if (cleaned.startsWith("1") && cleaned.length === 11) {
    // Check if it looks like an Australian number (starts with 04 after the 1)
    const afterCountryCode = cleaned.substring(1); // Remove the "1"
    if (afterCountryCode.startsWith("04") && afterCountryCode.length === 10) {
      // This is an Australian number with wrong country code
      cleaned = afterCountryCode.substring(1); // Remove leading 0, keep the 9 digits
      const result = `+${defaultCountryCode}${cleaned}`;
      console.log(`🔧 FIXED incorrect country code: ${phone} → ${result}`);
      return result;
    }
  }

  // Handle Australian numbers that start with "0" (local format)
  // e.g., 0412345678 -> 61412345678
  if (cleaned.startsWith("0") && cleaned.length === 10) {
    cleaned = cleaned.substring(1); // Remove leading 0
    const result = `+${defaultCountryCode}${cleaned}`;
    console.log(`✅ Converted local AU format: ${phone} → ${result}`);
    return result;
  }

  // If number already has country code 61 (Australian)
  if (cleaned.startsWith("61")) {
    // Australian mobile numbers: 61 + 9 digits = 11 total
    // Australian landline: 61 + 10 digits = 12 total (area code + number)
    if (cleaned.length >= 11 && cleaned.length <= 12) {
      const result = `+${cleaned}`;
      console.log(`✅ Already has AU country code: ${phone} → ${result}`);
      return result;
    } else {
      console.warn(`Invalid AU number length: ${cleaned.length} digits`);
    }
  }

  // If number is 9 digits (Australian mobile without country code)
  // e.g., 412345678
  if (cleaned.length === 9 && cleaned.startsWith("4")) {
    const result = `+${defaultCountryCode}${cleaned}`;
    console.log(`✅ 9-digit AU mobile: ${phone} → ${result}`);
    return result;
  }

  // Handle other country codes (e.g., +1 for US) - only if it's a valid US number
  if (cleaned.startsWith("1") && cleaned.length === 11) {
    // Valid US number pattern
    const areaCode = cleaned.substring(1, 4);
    // US area codes don't start with 0
    if (areaCode[0] !== "0") {
      const result = `+${cleaned}`;
      console.log(`✅ US/Canada number: ${phone} → ${result}`);
      return result;
    }
  }

  // If number has other country code (11+ digits)
  if (cleaned.length >= 11 && cleaned.length <= 15) {
    const result = `+${cleaned}`;
    console.log(`✅ International number: ${phone} → ${result}`);
    return result;
  }

  // If number is 10 digits (might be missing country code)
  if (cleaned.length === 10) {
    // Check if it looks like an Australian mobile (starts with 4)
    if (cleaned.startsWith("4")) {
      console.warn(`10-digit number starting with 4 - might be missing leading 0`);
      // Treat as 04XXXXXXXX
      cleaned = cleaned.substring(1);
      const result = `+${defaultCountryCode}${cleaned}`;
      console.log(`✅ Assumed AU mobile with missing 0: ${phone} → ${result}`);
      return result;
    }
    
    // Default to Australia for 10-digit numbers
    const result = `+${defaultCountryCode}${cleaned}`;
    console.log(`⚠️ 10-digit number, assuming AU: ${phone} → ${result}`);
    return result;
  }

  // If number is less than 9 digits, it's invalid
  if (cleaned.length < 9) {
    console.error(`❌ Phone number too short: ${phone} (cleaned: ${cleaned}, length: ${cleaned.length})`);
    return null;
  }

  // Default: prepend country code
  const result = `+${defaultCountryCode}${cleaned}`;
  console.log(`⚠️ Fallback formatting: ${phone} → ${result}`);
  return result;
}

/**
 * Validates if a phone number is in valid E.164 format
 * @param phone - Phone number to validate
 * @returns true if valid E.164 format
 */
export function isValidE164(phone: string): boolean {
  if (!phone) return false;
  
  // E.164 format: +[1-9]\d{1,14}
  const e164Regex = /^\+[1-9]\d{1,14}$/;
  return e164Regex.test(phone);
}

/**
 * Formats a phone number for display (pretty format)
 * @param phone - Phone number in E.164 format
 * @returns Formatted phone number for display (e.g., +61 412 345 678)
 */
export function formatForDisplay(phone: string): string {
  if (!phone) return "";

  // If not E.164, try to format it first
  if (!phone.startsWith("+")) {
    const e164 = formatToE164(phone);
    if (!e164) return phone; // Return original if can't format
    phone = e164;
  }

  // Handle Australian mobile numbers (+61 4XX XXX XXX)
  if (phone.startsWith("+61") && phone.length === 12 && phone.charAt(3) === "4") {
    const num = phone.substring(3); // Remove +61
    return `+61 ${num.substring(0, 3)} ${num.substring(3, 6)} ${num.substring(6)}`;
  }

  // Handle Australian landline numbers (+61 X XXXX XXXX)
  if (phone.startsWith("+61") && phone.length === 12) {
    const num = phone.substring(3); // Remove +61
    return `+61 ${num.substring(0, 1)} ${num.substring(1, 5)} ${num.substring(5)}`;
  }

  // Handle US/Canada numbers (+1XXXXXXXXXX) - for backwards compatibility
  if (phone.startsWith("+1") && phone.length === 12) {
    const num = phone.substring(2); // Remove +1
    return `+1 (${num.substring(0, 3)}) ${num.substring(3, 6)}-${num.substring(6)}`;
  }

  // For other countries, just return with country code separated
  const match = phone.match(/^(\+\d{1,3})(\d+)$/);
  if (match) {
    return `${match[1]} ${match[2]}`;
  }

  return phone;
}

/**
 * Formats phone number as user types (for input fields)
 * @param value - Current input value
 * @returns Formatted value for display in input
 */
export function formatPhoneInput(value: string): string {
  // Remove all non-digit characters
  const cleaned = value.replace(/\D/g, "");

  // Format as 04XX XXX XXX (Australian mobile format)
  if (cleaned.length === 0) {
    return "";
  } else if (cleaned.length <= 4) {
    return cleaned;
  } else if (cleaned.length <= 7) {
    return `${cleaned.slice(0, 4)} ${cleaned.slice(4)}`;
  } else {
    return `${cleaned.slice(0, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7, 10)}`;
  }
}

/**
 * Gets phone number from input (removes formatting)
 * @param formatted - Formatted phone number
 * @returns Raw digits only
 */
export function getPhoneDigits(formatted: string): string {
  return formatted.replace(/\D/g, "");
}