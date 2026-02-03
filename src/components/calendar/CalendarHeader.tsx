import { ChevronLeft, ChevronRight, Plus, CalendarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  type CalendarView,
  formatDateForDisplay,
  navigatePrevious,
  navigateNext,
} from '@/lib/calendarUtils';
import { cn } from '@/lib/utils';

interface CalendarHeaderProps {
  currentDate: Date;
  view: CalendarView;
  onDateChange: (date: Date) => void;
  onViewChange: (view: CalendarView) => void;
  onNewAppointment: () => void;
}

export default function CalendarHeader({
  currentDate,
  view,
  onDateChange,
  onViewChange,
  onNewAppointment,
}: CalendarHeaderProps) {
  const handlePrevious = () => {
    onDateChange(navigatePrevious(currentDate, view));
  };

  const handleNext = () => {
    onDateChange(navigateNext(currentDate, view));
  };

  const handleToday = () => {
    onDateChange(new Date());
  };

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-card border-b">
      {/* Navigation Controls */}
      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon" onClick={handlePrevious}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button variant="outline" onClick={handleToday}>
          今天
        </Button>
        <Button variant="outline" size="icon" onClick={handleNext}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Date Display with Picker */}
      <div className="flex items-center gap-2">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              className="text-lg font-semibold hover:bg-muted"
            >
              <CalendarIcon className="h-5 w-5 mr-2" />
              {formatDateForDisplay(currentDate, view)}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="center">
            <Calendar
              mode="single"
              selected={currentDate}
              onSelect={(date) => date && onDateChange(date)}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* View Switcher and New Appointment */}
      <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
        {/* View Switcher */}
        <div className="inline-flex rounded-md border bg-muted p-1">
          <button
            onClick={() => onViewChange('day')}
            className={cn(
              'px-3 py-1.5 text-sm font-medium rounded-sm transition-colors',
              view === 'day'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            日
          </button>
          <button
            onClick={() => onViewChange('week')}
            className={cn(
              'px-3 py-1.5 text-sm font-medium rounded-sm transition-colors',
              view === 'week'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            週
          </button>
          <button
            onClick={() => onViewChange('month')}
            className={cn(
              'px-3 py-1.5 text-sm font-medium rounded-sm transition-colors',
              view === 'month'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            月
          </button>
        </div>

        {/* New Appointment Button */}
        <Button onClick={onNewAppointment}>
          <Plus className="h-4 w-4 mr-1" />
          新增預約
        </Button>
      </div>
    </div>
  );
}
