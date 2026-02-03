import { useMemo } from 'react';
import { format } from 'date-fns';
import { zhTW } from 'date-fns/locale';
import {
  generateTimeSlots,
  getAppointmentsForDate,
  calculateAppointmentPosition,
  BUSINESS_START_HOUR,
  BUSINESS_END_HOUR,
} from '@/lib/calendarUtils';
import { PositionedAppointmentCard } from './AppointmentCard';
import type { StoreOrder, StoreStaff } from '@/types/store';
import { ScrollArea } from '@/components/ui/scroll-area';

interface CalendarDayViewProps {
  date: Date;
  orders: StoreOrder[];
  staff: StoreStaff[];
  onAppointmentClick: (order: StoreOrder) => void;
  onSlotClick?: (staffId: string, time: string) => void;
}

export default function CalendarDayView({
  date,
  orders,
  staff,
  onAppointmentClick,
  onSlotClick,
}: CalendarDayViewProps) {
  const timeSlots = useMemo(() => generateTimeSlots(), []);
  const activeStaff = useMemo(
    () => staff.filter((s) => s.isActive),
    [staff]
  );
  const dayOrders = useMemo(
    () => getAppointmentsForDate(orders, date),
    [orders, date]
  );

  // Group orders by staff
  const ordersByStaff = useMemo(() => {
    const grouped: Record<string, StoreOrder[]> = {};
    activeStaff.forEach((s) => {
      grouped[s.id] = dayOrders.filter((o) => o.staffId === s.id);
    });
    // Orders without assigned staff
    grouped['unassigned'] = dayOrders.filter((o) => !o.staffId);
    return grouped;
  }, [activeStaff, dayOrders]);

  const totalHours = BUSINESS_END_HOUR - BUSINESS_START_HOUR;
  const hourHeight = 60; // pixels per hour

  return (
    <div className="flex flex-col h-full">
      {/* Date Header */}
      <div className="flex-shrink-0 bg-muted/30 border-b p-2 text-center">
        <span className="text-sm font-medium">
          {format(date, 'M月d日 EEEE', { locale: zhTW })}
        </span>
      </div>

      <ScrollArea className="flex-1">
        <div className="flex">
          {/* Time Column */}
          <div className="flex-shrink-0 w-16 border-r bg-muted/20">
            <div className="h-10 border-b" /> {/* Header spacer */}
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

          {/* Staff Columns */}
          <div className="flex-1 flex min-w-0">
            {activeStaff.map((staffMember) => (
              <div
                key={staffMember.id}
                className="flex-1 min-w-[150px] border-r last:border-r-0"
              >
                {/* Staff Header */}
                <div className="h-10 border-b px-2 flex items-center justify-center bg-muted/30">
                  <span className="text-sm font-medium truncate">
                    {staffMember.name}
                  </span>
                </div>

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

                  {/* Click areas for each time slot */}
                  {timeSlots.map((slot) => {
                    const [hours, minutes] = slot.split(':').map(Number);
                    const top = (hours - BUSINESS_START_HOUR) * hourHeight + minutes;
                    return (
                      <div
                        key={slot}
                        className="absolute w-full h-[30px] hover:bg-primary/5 cursor-pointer transition-colors"
                        style={{ top: `${top}px` }}
                        onClick={() => onSlotClick?.(staffMember.id, slot)}
                      />
                    );
                  })}

                  {/* Appointments */}
                  {ordersByStaff[staffMember.id]?.map((order) => {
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
            ))}

            {/* Unassigned Column */}
            {ordersByStaff['unassigned']?.length > 0 && (
              <div className="flex-1 min-w-[150px] border-r last:border-r-0 bg-muted/10">
                <div className="h-10 border-b px-2 flex items-center justify-center bg-muted/30">
                  <span className="text-sm font-medium text-muted-foreground">
                    未指派
                  </span>
                </div>
                <div
                  className="relative"
                  style={{ height: `${totalHours * hourHeight}px` }}
                >
                  {Array.from({ length: totalHours }, (_, i) => (
                    <div
                      key={i}
                      className="absolute w-full border-b border-dashed border-muted"
                      style={{ top: `${i * hourHeight}px`, height: `${hourHeight}px` }}
                    />
                  ))}
                  {ordersByStaff['unassigned']?.map((order) => {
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
            )}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
