import { useState, useCallback } from 'react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import CalendarHeader from '@/components/calendar/CalendarHeader';
import CalendarDayView from '@/components/calendar/CalendarDayView';
import CalendarWeekView from '@/components/calendar/CalendarWeekView';
import CalendarMonthView from '@/components/calendar/CalendarMonthView';
import NewAppointmentDialog, {
  type NewAppointmentData,
} from '@/components/calendar/NewAppointmentDialog';
import OrderDetailDialog from '@/components/store/OrderDetailDialog';
import type { CalendarView } from '@/lib/calendarUtils';
import {
  mockOrders,
  mockStaff,
} from '@/lib/mockStoreData';
import type { StoreOrder } from '@/types/store';
import { OrderStatus, PaymentStatus } from '@/types/store';

export default function CalendarPage() {
  // Calendar state
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<CalendarView>('week');

  // Dialog state
  const [newAppointmentOpen, setNewAppointmentOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<StoreOrder | null>(null);
  const [orderDetailOpen, setOrderDetailOpen] = useState(false);

  // Initial values for new appointment (when clicking a slot)
  const [initialDate, setInitialDate] = useState<Date | undefined>();
  const [initialTime, setInitialTime] = useState<string | undefined>();
  const [initialStaffId, setInitialStaffId] = useState<string | undefined>();

  // Orders state (using mock data, would be from API in real app)
  const [orders, setOrders] = useState<StoreOrder[]>(mockOrders);

  // Handle view change
  const handleViewChange = useCallback((newView: CalendarView) => {
    setView(newView);
  }, []);

  // Handle date change
  const handleDateChange = useCallback((date: Date) => {
    setCurrentDate(date);
  }, []);

  // Handle day click (from week/month view)
  const handleDayClick = useCallback((date: Date) => {
    setCurrentDate(date);
    setView('day');
  }, []);

  // Handle appointment click
  const handleAppointmentClick = useCallback((order: StoreOrder) => {
    setSelectedOrder(order);
    setOrderDetailOpen(true);
  }, []);

  // Handle slot click (for quick appointment creation)
  const handleSlotClick = useCallback((
    dateOrStaffId: Date | string,
    time: string
  ) => {
    if (typeof dateOrStaffId === 'string') {
      // Day view: staffId and time
      setInitialDate(currentDate);
      setInitialTime(time);
      setInitialStaffId(dateOrStaffId);
    } else {
      // Week view: date and time
      setInitialDate(dateOrStaffId);
      setInitialTime(time);
      setInitialStaffId(undefined);
    }
    setNewAppointmentOpen(true);
  }, [currentDate]);

  // Handle new appointment button click
  const handleNewAppointment = useCallback(() => {
    setInitialDate(currentDate);
    setInitialTime(undefined);
    setInitialStaffId(undefined);
    setNewAppointmentOpen(true);
  }, [currentDate]);

  // Handle appointment submission
  const handleAppointmentSubmit = useCallback((data: NewAppointmentData) => {
    // Generate customer ID for new customers
    const customerId = data.customerId || `new_cust_${Date.now()}`;

    // Generate a new order
    const newOrder: StoreOrder = {
      id: `order_${Date.now()}`,
      orderNumber: `ORD-${format(new Date(), 'yyyyMMdd')}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      customerId,
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      staffId: data.staffId,
      staffName: data.staffName,
      serviceId: data.serviceId,
      serviceName: data.serviceName,
      serviceCategory: data.serviceCategory,
      appointmentDate: data.appointmentDate,
      appointmentTime: data.appointmentTime,
      duration: data.duration,
      originalPrice: data.originalPrice,
      depositAmount: data.depositAmount,
      remainingAmount: data.originalPrice - data.depositAmount,
      status: OrderStatus.PENDING_CONFIRMATION,
      paymentStatus: PaymentStatus.DEPOSIT_PAID,
      notes: data.notes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setOrders((prev) => [...prev, newOrder]);
    toast.success('預約已建立', {
      description: `${data.customerName} - ${data.serviceName}`,
    });
  }, []);

  // Order action handlers
  const handleConfirmOrder = useCallback((order: StoreOrder) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id
          ? {
              ...o,
              status: OrderStatus.UPCOMING,
              confirmedAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }
          : o
      )
    );
    toast.success('預約已確認');
  }, []);

  const handleRejectOrder = useCallback((order: StoreOrder, reason: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id
          ? {
              ...o,
              status: OrderStatus.CANCELLED_BY_STORE,
              paymentStatus: PaymentStatus.FULL_REFUND,
              refundAmount: o.depositAmount,
              cancellationReason: reason,
              cancelledAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }
          : o
      )
    );
    toast.success('預約已拒絕');
  }, []);

  const handleCompleteOrder = useCallback((order: StoreOrder) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id
          ? {
              ...o,
              status: OrderStatus.COMPLETED,
              paymentStatus: PaymentStatus.FULLY_PAID,
              remainingAmount: 0,
              completedAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }
          : o
      )
    );
    toast.success('服務已完成');
  }, []);

  const handleCancelOrder = useCallback((order: StoreOrder, reason: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id
          ? {
              ...o,
              status: OrderStatus.CANCELLED_BY_STORE,
              cancellationReason: reason,
              cancelledAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }
          : o
      )
    );
    toast.success('預約已取消');
  }, []);

  const handleNoShowOrder = useCallback((order: StoreOrder) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id
          ? {
              ...o,
              status: OrderStatus.NO_SHOW,
              cancelledAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }
          : o
      )
    );
    toast.success('已標記為爽約');
  }, []);

  // Filter orders for display (exclude cancelled/no-show)
  const displayOrders = orders.filter(
    (o) =>
      o.status !== OrderStatus.CANCELLED_BY_CUSTOMER &&
      o.status !== OrderStatus.CANCELLED_BY_STORE &&
      o.status !== OrderStatus.NO_SHOW
  );

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      {/* Calendar Header */}
      <CalendarHeader
        currentDate={currentDate}
        view={view}
        onDateChange={handleDateChange}
        onViewChange={handleViewChange}
        onNewAppointment={handleNewAppointment}
      />

      {/* Calendar View */}
      <div className="flex-1 overflow-hidden bg-background">
        {view === 'day' && (
          <CalendarDayView
            date={currentDate}
            orders={displayOrders}
            staff={mockStaff}
            onAppointmentClick={handleAppointmentClick}
            onSlotClick={handleSlotClick}
          />
        )}
        {view === 'week' && (
          <CalendarWeekView
            date={currentDate}
            orders={displayOrders}
            onAppointmentClick={handleAppointmentClick}
            onDayClick={handleDayClick}
            onSlotClick={handleSlotClick}
          />
        )}
        {view === 'month' && (
          <CalendarMonthView
            date={currentDate}
            orders={displayOrders}
            onAppointmentClick={handleAppointmentClick}
            onDayClick={handleDayClick}
          />
        )}
      </div>

      {/* New Appointment Dialog */}
      <NewAppointmentDialog
        open={newAppointmentOpen}
        onOpenChange={setNewAppointmentOpen}
        onSubmit={handleAppointmentSubmit}
        initialDate={initialDate}
        initialTime={initialTime}
        initialStaffId={initialStaffId}
      />

      {/* Order Detail Dialog */}
      <OrderDetailDialog
        order={selectedOrder}
        open={orderDetailOpen}
        onOpenChange={setOrderDetailOpen}
        onConfirm={handleConfirmOrder}
        onReject={handleRejectOrder}
        onComplete={handleCompleteOrder}
        onCancel={handleCancelOrder}
        onNoShow={handleNoShowOrder}
      />
    </div>
  );
}
