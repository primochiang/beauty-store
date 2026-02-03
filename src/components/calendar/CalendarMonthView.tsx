import { useMemo } from 'react';
import { format, isToday, isSameDay, isSameMonth } from 'date-fns';
import { cn } from '@/lib/utils';
import {
  getMonthDays,
  getAppointmentsForDate,
} from '@/lib/calendarUtils';
import AppointmentCard from './AppointmentCard';
import type { StoreOrder } from '@/types/store';

interface CalendarMonthViewProps {
  date: Date;
  orders: StoreOrder[];
  onAppointmentClick: (order: StoreOrder) => void;
  onDayClick: (date: Date) => void;
}

const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六'];
const MAX_VISIBLE_APPOINTMENTS = 3;

export default function CalendarMonthView({
  date,
  orders,
  onAppointmentClick,
  onDayClick,
}: CalendarMonthViewProps) {
  const monthDays = useMemo(() => getMonthDays(date), [date]);
  const weeks = useMemo(() => {
    const result: Date[][] = [];
    for (let i = 0; i < monthDays.length; i += 7) {
      result.push(monthDays.slice(i, i + 7));
    }
    return result;
  }, [monthDays]);

  // Get appointments for each day
  const appointmentsByDay = useMemo(() => {
    const grouped: Record<string, StoreOrder[]> = {};
    monthDays.forEach((day) => {
      const dateStr = format(day, 'yyyy-MM-dd');
      grouped[dateStr] = getAppointmentsForDate(orders, day);
    });
    return grouped;
  }, [monthDays, orders]);

  return (
    <div className="flex flex-col h-full">
      {/* Weekday Header */}
      <div className="flex-shrink-0 grid grid-cols-7 border-b bg-muted/30">
        {WEEKDAY_LABELS.map((label, i) => (
          <div
            key={label}
            className={cn(
              'py-2 text-center text-sm font-medium',
              (i === 0 || i === 6) && 'text-muted-foreground'
            )}
          >
            {label}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 grid grid-rows-[repeat(auto-fill,minmax(100px,1fr))]">
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="grid grid-cols-7 border-b last:border-b-0">
            {week.map((day) => {
              const dateStr = format(day, 'yyyy-MM-dd');
              const dayAppointments = appointmentsByDay[dateStr] || [];
              const isCurrentMonth = isSameMonth(day, date);
              const isCurrentDay = isToday(day);
              const isSelected = isSameDay(day, date);
              const hasMore = dayAppointments.length > MAX_VISIBLE_APPOINTMENTS;
              const visibleAppointments = dayAppointments.slice(0, MAX_VISIBLE_APPOINTMENTS);
              const moreCount = dayAppointments.length - MAX_VISIBLE_APPOINTMENTS;

              return (
                <div
                  key={dateStr}
                  className={cn(
                    'min-h-[100px] border-r last:border-r-0 p-1 flex flex-col',
                    !isCurrentMonth && 'bg-muted/20',
                    isCurrentDay && 'bg-primary/5'
                  )}
                >
                  {/* Day Number */}
                  <button
                    onClick={() => onDayClick(day)}
                    className={cn(
                      'w-7 h-7 flex items-center justify-center rounded-full text-sm mb-1 hover:bg-muted transition-colors',
                      !isCurrentMonth && 'text-muted-foreground',
                      isCurrentDay && 'bg-primary text-primary-foreground hover:bg-primary/90',
                      isSelected && !isCurrentDay && 'bg-muted ring-2 ring-primary'
                    )}
                  >
                    {format(day, 'd')}
                  </button>

                  {/* Appointments */}
                  <div className="flex-1 space-y-0.5 overflow-hidden">
                    {visibleAppointments.map((order) => (
                      <AppointmentCard
                        key={order.id}
                        order={order}
                        onClick={onAppointmentClick}
                        compact
                      />
                    ))}
                    {hasMore && (
                      <button
                        onClick={() => onDayClick(day)}
                        className="w-full text-left px-2 py-0.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted rounded transition-colors"
                      >
                        +{moreCount} 更多
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
