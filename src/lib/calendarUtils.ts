import {
  format,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  addDays,
  addWeeks,
  addMonths,
  subDays,
  subWeeks,
  subMonths,
  isToday,
  isBefore,
  isAfter,
  setHours,
  setMinutes,
  getDay,
} from 'date-fns';
import { zhTW } from 'date-fns/locale';
import type { StoreOrder, StoreStaff } from '@/types/store';

// Calendar view types
export type CalendarView = 'day' | 'week' | 'month';

// Time slot interval in minutes
export const TIME_SLOT_INTERVAL = 30;

// Business hours
export const BUSINESS_START_HOUR = 9;
export const BUSINESS_END_HOUR = 18;

// Day names mapping for staff availability
export const DAY_NAMES: Record<number, string> = {
  0: 'sunday',
  1: 'monday',
  2: 'tuesday',
  3: 'wednesday',
  4: 'thursday',
  5: 'friday',
  6: 'saturday',
};

// Generate time slots for a day
export function generateTimeSlots(
  startHour: number = BUSINESS_START_HOUR,
  endHour: number = BUSINESS_END_HOUR,
  interval: number = TIME_SLOT_INTERVAL
): string[] {
  const slots: string[] = [];
  for (let hour = startHour; hour < endHour; hour++) {
    for (let minute = 0; minute < 60; minute += interval) {
      slots.push(
        `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
      );
    }
  }
  return slots;
}

// Format date for display
export function formatDateForDisplay(date: Date, view: CalendarView): string {
  switch (view) {
    case 'day':
      return format(date, 'yyyy年M月d日 (EEEE)', { locale: zhTW });
    case 'week':
      const weekStart = startOfWeek(date, { weekStartsOn: 0 });
      const weekEnd = endOfWeek(date, { weekStartsOn: 0 });
      if (weekStart.getMonth() === weekEnd.getMonth()) {
        return `${format(weekStart, 'yyyy年M月d日', { locale: zhTW })} - ${format(weekEnd, 'd日', { locale: zhTW })}`;
      }
      return `${format(weekStart, 'yyyy年M月d日', { locale: zhTW })} - ${format(weekEnd, 'M月d日', { locale: zhTW })}`;
    case 'month':
      return format(date, 'yyyy年M月', { locale: zhTW });
    default:
      return format(date, 'yyyy年M月d日', { locale: zhTW });
  }
}

// Navigation functions
export function navigatePrevious(date: Date, view: CalendarView): Date {
  switch (view) {
    case 'day':
      return subDays(date, 1);
    case 'week':
      return subWeeks(date, 1);
    case 'month':
      return subMonths(date, 1);
    default:
      return date;
  }
}

export function navigateNext(date: Date, view: CalendarView): Date {
  switch (view) {
    case 'day':
      return addDays(date, 1);
    case 'week':
      return addWeeks(date, 1);
    case 'month':
      return addMonths(date, 1);
    default:
      return date;
  }
}

// Get days for week view
export function getWeekDays(date: Date): Date[] {
  const weekStart = startOfWeek(date, { weekStartsOn: 0 });
  const weekEnd = endOfWeek(date, { weekStartsOn: 0 });
  return eachDayOfInterval({ start: weekStart, end: weekEnd });
}

// Get days for month view (including overflow from prev/next months)
export function getMonthDays(date: Date): Date[] {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
}

// Get appointments for a specific date
export function getAppointmentsForDate(
  orders: StoreOrder[],
  date: Date
): StoreOrder[] {
  const dateStr = format(date, 'yyyy-MM-dd');
  return orders.filter((order) => order.appointmentDate === dateStr);
}

// Get appointments for a date range
export function getAppointmentsForDateRange(
  orders: StoreOrder[],
  startDate: Date,
  endDate: Date
): StoreOrder[] {
  const start = format(startDate, 'yyyy-MM-dd');
  const end = format(endDate, 'yyyy-MM-dd');
  return orders.filter(
    (order) =>
      order.appointmentDate >= start && order.appointmentDate <= end
  );
}

// Check if a time slot is available for a staff member
export function isTimeSlotAvailable(
  staffId: string,
  date: Date,
  timeSlot: string,
  duration: number,
  existingOrders: StoreOrder[],
  staff: StoreStaff[]
): boolean {
  const staffMember = staff.find((s) => s.id === staffId);
  if (!staffMember || !staffMember.isActive) return false;

  // Check weekly availability
  const dayIndex = getDay(date);
  const dayName = DAY_NAMES[dayIndex];
  const availableSlots = staffMember.weeklyAvailability[dayName] || [];

  if (!availableSlots.includes(timeSlot)) return false;

  // Check for conflicts with existing orders
  const dateStr = format(date, 'yyyy-MM-dd');
  const staffOrders = existingOrders.filter(
    (order) =>
      order.staffId === staffId &&
      order.appointmentDate === dateStr &&
      order.status !== 'cancelled_by_customer' &&
      order.status !== 'cancelled_by_store'
  );

  const slotStart = parseTimeToMinutes(timeSlot);
  const slotEnd = slotStart + duration;

  for (const order of staffOrders) {
    const orderStart = parseTimeToMinutes(order.appointmentTime);
    const orderEnd = orderStart + order.duration;

    // Check for overlap
    if (slotStart < orderEnd && slotEnd > orderStart) {
      return false;
    }
  }

  return true;
}

// Get available time slots for a staff member on a specific date
export function getAvailableTimeSlots(
  staffId: string,
  date: Date,
  duration: number,
  existingOrders: StoreOrder[],
  staff: StoreStaff[]
): string[] {
  const allSlots = generateTimeSlots();
  return allSlots.filter((slot) =>
    isTimeSlotAvailable(staffId, date, slot, duration, existingOrders, staff)
  );
}

// Parse time string to minutes from midnight
export function parseTimeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

// Format minutes to time string
export function formatMinutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

// Calculate appointment position and height for calendar display
export function calculateAppointmentPosition(
  appointmentTime: string,
  duration: number,
  startHour: number = BUSINESS_START_HOUR
): { top: number; height: number } {
  const startMinutes = parseTimeToMinutes(appointmentTime);
  const dayStartMinutes = startHour * 60;
  const minutesFromDayStart = startMinutes - dayStartMinutes;

  // Each hour = 60px, so each minute = 1px
  const top = minutesFromDayStart;
  const height = duration;

  return { top, height };
}

// Get color for appointment based on service category
export function getAppointmentColor(category: string): string {
  const colors: Record<string, string> = {
    '美甲': 'bg-pink-100 border-pink-300 text-pink-800',
    '美睫': 'bg-purple-100 border-purple-300 text-purple-800',
    '臉部護理': 'bg-blue-100 border-blue-300 text-blue-800',
    '紋繡': 'bg-amber-100 border-amber-300 text-amber-800',
    '美髮': 'bg-green-100 border-green-300 text-green-800',
    '美容': 'bg-teal-100 border-teal-300 text-teal-800',
  };
  return colors[category] || 'bg-gray-100 border-gray-300 text-gray-800';
}

// Check if a date is in the past
export function isPastDate(date: Date): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return isBefore(date, today);
}

// Check if a date is too far in the future (max 3 months)
export function isTooFarInFuture(date: Date): boolean {
  const maxDate = addMonths(new Date(), 3);
  return isAfter(date, maxDate);
}

// Validate appointment date and time
export function validateAppointmentDateTime(
  date: Date,
  time: string
): { valid: boolean; error?: string } {
  if (isPastDate(date)) {
    return { valid: false, error: '不可預約過去的日期' };
  }

  if (isTooFarInFuture(date)) {
    return { valid: false, error: '最多只能預約3個月內的日期' };
  }

  const [hours] = time.split(':').map(Number);
  if (hours < BUSINESS_START_HOUR || hours >= BUSINESS_END_HOUR) {
    return { valid: false, error: `請選擇營業時間內的時段 (${BUSINESS_START_HOUR}:00-${BUSINESS_END_HOUR}:00)` };
  }

  // Check if the selected time has already passed today
  if (isToday(date)) {
    const now = new Date();
    const [selectedHour, selectedMinute] = time.split(':').map(Number);
    const selectedTime = setMinutes(setHours(date, selectedHour), selectedMinute);
    if (isBefore(selectedTime, now)) {
      return { valid: false, error: '不可預約已過的時間' };
    }
  }

  return { valid: true };
}

// Get staff members available for a specific service
export function getStaffForService(
  staff: StoreStaff[],
  serviceCategory: string
): StoreStaff[] {
  return staff.filter(
    (s) =>
      s.isActive &&
      s.specialties.some((specialty) =>
        specialty.toLowerCase().includes(serviceCategory.toLowerCase()) ||
        serviceCategory.toLowerCase().includes(specialty.toLowerCase())
      )
  );
}

// Format short weekday
export function formatShortWeekday(date: Date): string {
  return format(date, 'EEE', { locale: zhTW });
}

// Format day number
export function formatDayNumber(date: Date): string {
  return format(date, 'd');
}

// Check if date is in current month
export function isCurrentMonth(date: Date, referenceDate: Date): boolean {
  return (
    date.getMonth() === referenceDate.getMonth() &&
    date.getFullYear() === referenceDate.getFullYear()
  );
}
