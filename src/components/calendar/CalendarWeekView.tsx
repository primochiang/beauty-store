import { useMemo } from 'react';
import { format, isToday, isSameDay } from 'date-fns';
import { zhTW } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import {
  getWeekDays,
  getAppointmentsForDate,
  calculateAppointmentPosition,
  BUSINESS_START_HOUR,
  BUSINESS_END_HOUR,
} from '@/lib/calendarUtils';
import { PositionedAppointmentCard } from './AppointmentCard';
import type { StoreOrder } from '@/types/store';
import { ScrollArea } from '@/components/ui/scroll-area';

interface CalendarWeekViewProps {
  date: Date;
  orders: StoreOrder[];
  onAppointmentClick: (order: StoreOrder) => void;
  onDayClick: (date: Date) => void;
  onSlotClick?: (date: Date, time: string) => void;
}

export default function CalendarWeekView({
  date,
  orders,
  onAppointmentClick,
  onDayClick,
  onSlotClick,
}: CalendarWeekViewProps) {
  const weekDays = useMemo(() => getWeekDays(date), [date]);
  const totalHours = BUSINESS_END_HOUR - BUSINESS_START_HOUR;
  const hourHeight = 60;

  // Get appointments for each day
  const appointmentsByDay = useMemo(() => {
    const grouped: Record<string, StoreOrder[]> = {};
    weekDays.forEach((day) => {
      const dateStr = format(day, 'yyyy-MM-dd');
      grouped[dateStr] = getAppointmentsForDate(orders, day);
    });
    return grouped;
  }, [weekDays, orders]);

  return (
    <div className="flex flex-col h-full">
      <ScrollArea className="flex-1">
        <div className="flex min-w-[800px]">
          {/* Time Column */}
          <div className="flex-shrink-0 w-16 border-r bg-muted/20">
            <div className="h-16 border-b" /> {/* Header spacer */}
            {Array.from({ length: totalHours }, (_, i) => (
              <div
                key={i}
                className="h-[60px] border-b text-xs text-muted-foreground pr-2 text-right"
                style={{ paddingTop: '2px' }}
              >
                {(BUSINESS_START_HOUR + i).toString().padStart(2, '0')}:00
              </div>
            ))}
          </div>

          {/* Day Columns */}
          <div className="flex-1 flex">
            {weekDays.map((day) => {
              const dateStr = format(day, 'yyyy-MM-dd');
              const dayAppointments = appointmentsByDay[dateStr] || [];
              const isCurrentDay = isToday(day);
              const isSelected = isSameDay(day, date);

              return (
                <div
                  key={dateStr}
                  className={cn(
                    'flex-1 min-w-[100px] border-r last:border-r-0',
                    isCurrentDay && 'bg-primary/5'
                  )}
                >
                  {/* Day Header */}
                  <button
                    onClick={() => onDayClick(day)}
                    className={cn(
                      'w-full h-16 border-b px-1 flex flex-col items-center justify-center hover:bg-muted/50 transition-colors',
                      isSelected && 'bg-muted'
                    )}
                  >
                    <span className="text-xs text-muted-foreground">
                      {format(day, 'EEE', { locale: zhTW })}
                    </span>
                    <span
                      className={cn(
                        'text-lg font-semibold w-8 h-8 flex items-center justify-center rounded-full',
                        isCurrentDay && 'bg-primary text-primary-foreground'
                      )}
                    >
                      {format(day, 'd')}
                    </span>
                  </button>

                  {/* Time Grid */}
                  <div
                    className="relative"
                    style={{ height: `${totalHours * hourHeight}px` }}
                  >
                    {/* Hour lines */}
                    {Array.from({ length: totalHours }, (_, i) => (
                      <div
                        key={i}
                        className="absolute w-full border-b border-dashed border-muted"
                        style={{ top: `${i * hourHeight}px`, height: `${hourHeight}px` }}
                      />
                    ))}

                    {/* Half-hour lines */}
                    {Array.from({ length: totalHours }, (_, i) => (
                      <div
                        key={`half-${i}`}
                        className="absolute w-full border-b border-dotted border-muted/50"
                        style={{ top: `${i * hourHeight + 30}px` }}
                      />
                    ))}

                    {/* Click areas for time slots */}
                    {Array.from({ length: totalHours * 2 }, (_, i) => {
                      const hour = Math.floor(i / 2) + BUSINESS_START_HOUR;
                      const minute = (i % 2) * 30;
                      const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
                      return (
                        <div
                          key={`slot-${i}`}
                          className="absolute w-full h-[30px] hover:bg-primary/10 cursor-pointer transition-colors"
                          style={{ top: `${i * 30}px` }}
                          onClick={() => onSlotClick?.(day, time)}
                        />
                      );
                    })}

                    {/* Appointments */}
                    {dayAppointments.map((order) => {
                      const { top, height } = calculateAppointmentPosition(
                        order.appointmentTime,
                        order.duration
                      );
                      return (
                        <PositionedAppointmentCard
                          key={order.id}
                          order={order}
                          onClick={onAppointmentClick}
                          top={top}
                          height={height}
                          left={2}
                          width={96}
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
