import { Clock, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getAppointmentColor } from '@/lib/calendarUtils';
import type { StoreOrder } from '@/types/store';

interface AppointmentCardProps {
  order: StoreOrder;
  onClick?: (order: StoreOrder) => void;
  compact?: boolean;
  showTime?: boolean;
}

export default function AppointmentCard({
  order,
  onClick,
  compact = false,
  showTime = true,
}: AppointmentCardProps) {
  const colorClass = getAppointmentColor(order.serviceCategory);

  if (compact) {
    return (
      <button
        onClick={() => onClick?.(order)}
        className={cn(
          'w-full text-left px-2 py-1 rounded text-xs truncate border-l-2',
          colorClass,
          'hover:opacity-80 transition-opacity'
        )}
      >
        {order.appointmentTime} {order.customerName}
      </button>
    );
  }

  return (
    <button
      onClick={() => onClick?.(order)}
      className={cn(
        'w-full text-left p-2 rounded-md border transition-all',
        colorClass,
        'hover:shadow-md hover:scale-[1.02]'
      )}
    >
      <div className="font-medium text-sm truncate">{order.serviceName}</div>
      <div className="flex items-center gap-1 text-xs mt-1 opacity-80">
        <User className="h-3 w-3" />
        <span className="truncate">{order.customerName}</span>
      </div>
      {showTime && (
        <div className="flex items-center gap-1 text-xs mt-0.5 opacity-80">
          <Clock className="h-3 w-3" />
          <span>
            {order.appointmentTime} ({order.duration}分)
          </span>
        </div>
      )}
      {order.staffName && (
        <div className="text-xs mt-1 opacity-70 truncate">
          服務人員: {order.staffName}
        </div>
      )}
    </button>
  );
}

// Positioned appointment card for day/week views
interface PositionedAppointmentCardProps extends AppointmentCardProps {
  top: number;
  height: number;
  left?: number;
  width?: number;
}

export function PositionedAppointmentCard({
  order,
  onClick,
  top,
  height,
  left = 0,
  width = 100,
}: PositionedAppointmentCardProps) {
  const colorClass = getAppointmentColor(order.serviceCategory);
  const isShort = height < 45;

  return (
    <button
      onClick={() => onClick?.(order)}
      className={cn(
        'absolute p-1.5 rounded border overflow-hidden transition-all text-left',
        colorClass,
        'hover:shadow-md hover:z-10'
      )}
      style={{
        top: `${top}px`,
        height: `${Math.max(height, 25)}px`,
        left: `${left}%`,
        width: `${width}%`,
      }}
    >
      {isShort ? (
        <div className="text-xs font-medium truncate">
          {order.appointmentTime} {order.customerName}
        </div>
      ) : (
        <>
          <div className="font-medium text-xs truncate">{order.serviceName}</div>
          <div className="text-xs truncate opacity-80">{order.customerName}</div>
          {height >= 60 && (
            <div className="text-xs opacity-70">
              {order.appointmentTime} ({order.duration}分)
            </div>
          )}
        </>
      )}
    </button>
  );
}
