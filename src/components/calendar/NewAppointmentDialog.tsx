import { useState, useMemo, useEffect } from 'react';
import { format } from 'date-fns';
import { zhTW } from 'date-fns/locale';
import { CalendarIcon, Search, Clock, DollarSign, AlertCircle, UserPlus } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  validateAppointmentDateTime,
  getAvailableTimeSlots,
  getStaffForService,
  generateTimeSlots,
} from '@/lib/calendarUtils';
import {
  mockCustomers,
  mockStaff,
  mockServices,
  mockOrders,
  getServiceCategories,
  getServicesByCategory,
  type StoreService,
} from '@/lib/mockStoreData';
import type { StoreCustomer, StoreStaff } from '@/types/store';

interface NewAppointmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (appointment: NewAppointmentData) => void;
  initialDate?: Date;
  initialTime?: string;
  initialStaffId?: string;
}

export interface NewAppointmentData {
  customerId?: string; // Optional for new customers
  customerName: string;
  customerPhone: string;
  isNewCustomer?: boolean;
  serviceId: string;
  serviceName: string;
  serviceCategory: string;
  staffId?: string;
  staffName?: string;
  appointmentDate: string;
  appointmentTime: string;
  duration: number;
  originalPrice: number;
  depositAmount: number;
  notes?: string;
}

export default function NewAppointmentDialog({
  open,
  onOpenChange,
  onSubmit,
  initialDate,
  initialTime,
  initialStaffId,
}: NewAppointmentDialogProps) {
  // Form state
  const [selectedCustomer, setSelectedCustomer] = useState<StoreCustomer | null>(null);
  const [isNewCustomer, setIsNewCustomer] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [selectedService, setSelectedService] = useState<StoreService | null>(null);
  const [selectedStaff, setSelectedStaff] = useState<StoreStaff | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(initialDate || new Date());
  const [selectedTime, setSelectedTime] = useState<string>(initialTime || '');
  const [notes, setNotes] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (open) {
      setSelectedDate(initialDate || new Date());
      setSelectedTime(initialTime || '');
      if (initialStaffId) {
        const staff = mockStaff.find((s) => s.id === initialStaffId);
        setSelectedStaff(staff || null);
      }
    } else {
      // Reset form on close
      setSelectedCustomer(null);
      setIsNewCustomer(false);
      setNewCustomerName('');
      setNewCustomerPhone('');
      setSelectedService(null);
      setSelectedStaff(null);
      setSelectedDate(new Date());
      setSelectedTime('');
      setNotes('');
      setCustomerSearch('');
      setError(null);
    }
  }, [open, initialDate, initialTime, initialStaffId]);

  // Filter customers based on search
  const filteredCustomers = useMemo(() => {
    if (!customerSearch) return mockCustomers.slice(0, 10);
    const search = customerSearch.toLowerCase();
    return mockCustomers.filter(
      (c) =>
        c.name.toLowerCase().includes(search) ||
        c.phone.includes(search)
    );
  }, [customerSearch]);

  // Group services by category
  const serviceCategories = useMemo(() => getServiceCategories(), []);

  // Get staff that can perform the selected service
  const availableStaff = useMemo(() => {
    if (!selectedService) return mockStaff.filter((s) => s.isActive);
    return getStaffForService(mockStaff, selectedService.category);
  }, [selectedService]);

  // Get available time slots for the selected staff and date
  const availableTimeSlots = useMemo(() => {
    if (!selectedDate || !selectedService) return generateTimeSlots();
    if (!selectedStaff) {
      // If no staff selected, show all business hours
      return generateTimeSlots();
    }
    return getAvailableTimeSlots(
      selectedStaff.id,
      selectedDate,
      selectedService.duration,
      mockOrders,
      mockStaff
    );
  }, [selectedDate, selectedService, selectedStaff]);

  // Calculate deposit
  const depositAmount = selectedService
    ? Math.round(selectedService.price * selectedService.depositRate)
    : 0;

  // Validate phone number format (Taiwan mobile)
  const isValidPhone = (phone: string): boolean => {
    const cleaned = phone.replace(/[-\s]/g, '');
    return /^09\d{8}$/.test(cleaned);
  };

  // Validate form
  const validateForm = (): boolean => {
    if (isNewCustomer) {
      if (!newCustomerName.trim()) {
        setError('請輸入客戶姓名');
        return false;
      }
      if (!newCustomerPhone.trim()) {
        setError('請輸入客戶電話');
        return false;
      }
      if (!isValidPhone(newCustomerPhone)) {
        setError('請輸入有效的手機號碼（例：0912-345-678）');
        return false;
      }
    } else {
      if (!selectedCustomer) {
        setError('請選擇客戶或新增客戶');
        return false;
      }
    }
    if (!selectedService) {
      setError('請選擇服務項目');
      return false;
    }
    if (!selectedDate) {
      setError('請選擇日期');
      return false;
    }
    if (!selectedTime) {
      setError('請選擇時間');
      return false;
    }

    const validation = validateAppointmentDateTime(selectedDate, selectedTime);
    if (!validation.valid) {
      setError(validation.error || '日期時間無效');
      return false;
    }

    setError(null);
    return true;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;
    if (!selectedService || !selectedDate) return;
    if (!isNewCustomer && !selectedCustomer) return;

    const customerName = isNewCustomer ? newCustomerName.trim() : selectedCustomer!.name;
    const customerPhone = isNewCustomer ? newCustomerPhone.trim() : selectedCustomer!.phone;

    const appointment: NewAppointmentData = {
      customerId: isNewCustomer ? undefined : selectedCustomer!.id,
      customerName,
      customerPhone,
      isNewCustomer,
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      serviceCategory: selectedService.category,
      staffId: selectedStaff?.id,
      staffName: selectedStaff?.name,
      appointmentDate: format(selectedDate, 'yyyy-MM-dd'),
      appointmentTime: selectedTime,
      duration: selectedService.duration,
      originalPrice: selectedService.price,
      depositAmount,
      notes: notes || undefined,
    };

    onSubmit(appointment);
    onOpenChange(false);
  };

  // Toggle new customer mode
  const handleToggleNewCustomer = () => {
    setIsNewCustomer(!isNewCustomer);
    setSelectedCustomer(null);
    setNewCustomerName('');
    setNewCustomerPhone('');
    setCustomerSearch('');
    setError(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>新增預約</DialogTitle>
          <DialogDescription>
            填寫以下資訊以建立新的預約
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2 min-h-0">
          <div className="space-y-6 pb-4">
            {/* Error Message */}
            {error && (
              <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                {error}
              </div>
            )}

            {/* Customer Selection */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>客戶 *</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-auto py-1 px-2 text-xs"
                  onClick={handleToggleNewCustomer}
                >
                  <UserPlus className="h-3 w-3 mr-1" />
                  {isNewCustomer ? '選擇現有客戶' : '新增客戶'}
                </Button>
              </div>

              {isNewCustomer ? (
                /* New Customer Form */
                <div className="space-y-3 p-3 border rounded-lg bg-muted/30">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                    <UserPlus className="h-4 w-4" />
                    <span>新客戶資訊</span>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newCustomerName" className="text-xs">姓名 *</Label>
                    <Input
                      id="newCustomerName"
                      placeholder="輸入客戶姓名"
                      value={newCustomerName}
                      onChange={(e) => setNewCustomerName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newCustomerPhone" className="text-xs">手機號碼 *</Label>
                    <Input
                      id="newCustomerPhone"
                      placeholder="例：0912-345-678"
                      value={newCustomerPhone}
                      onChange={(e) => setNewCustomerPhone(e.target.value)}
                    />
                  </div>
                </div>
              ) : (
                /* Existing Customer Selection */
                <>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="搜尋客戶姓名或電話..."
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                  {selectedCustomer ? (
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={selectedCustomer.avatar} />
                          <AvatarFallback>{selectedCustomer.name[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium flex items-center gap-2">
                            {selectedCustomer.name}
                            {selectedCustomer.isVIP && (
                              <Badge variant="secondary" className="text-xs">VIP</Badge>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {selectedCustomer.phone}
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedCustomer(null)}
                      >
                        變更
                      </Button>
                    </div>
                  ) : (
                    <div className="border rounded-lg max-h-40 overflow-y-auto">
                      {filteredCustomers.length === 0 ? (
                        <div className="p-4 text-center text-muted-foreground text-sm">
                          找不到符合的客戶
                        </div>
                      ) : (
                        filteredCustomers.map((customer) => (
                          <button
                            key={customer.id}
                            onClick={() => {
                              setSelectedCustomer(customer);
                              setCustomerSearch('');
                            }}
                            className="w-full flex items-center gap-3 p-3 hover:bg-muted transition-colors text-left"
                          >
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={customer.avatar} />
                              <AvatarFallback>{customer.name[0]}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium flex items-center gap-2">
                                {customer.name}
                                {customer.isVIP && (
                                  <Badge variant="secondary" className="text-xs">VIP</Badge>
                                )}
                              </div>
                              <div className="text-sm text-muted-foreground truncate">
                                {customer.phone}
                              </div>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Service Selection */}
            <div className="space-y-2">
              <Label>服務項目 *</Label>
              <Select
                value={selectedService?.id}
                onValueChange={(value) => {
                  const service = mockServices.find((s) => s.id === value);
                  setSelectedService(service || null);
                  // Reset staff if they can't perform this service
                  if (service && selectedStaff) {
                    const canPerform = selectedStaff.specialties.some((s) =>
                      s.toLowerCase().includes(service.category.toLowerCase()) ||
                      service.category.toLowerCase().includes(s.toLowerCase())
                    );
                    if (!canPerform) {
                      setSelectedStaff(null);
                    }
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="選擇服務項目" />
                </SelectTrigger>
                <SelectContent>
                  {serviceCategories.map((category) => (
                    <SelectGroup key={category}>
                      <SelectLabel>{category}</SelectLabel>
                      {getServicesByCategory(category).map((service) => (
                        <SelectItem key={service.id} value={service.id}>
                          <div className="flex items-center justify-between w-full gap-4">
                            <span>{service.name}</span>
                            <span className="text-muted-foreground text-xs">
                              {service.duration}分 / ${service.price}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  ))}
                </SelectContent>
              </Select>
              {selectedService && (
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {selectedService.duration} 分鐘
                  </span>
                  <span className="flex items-center gap-1">
                    <DollarSign className="h-4 w-4" />
                    ${selectedService.price}
                  </span>
                </div>
              )}
            </div>

            {/* Staff Selection */}
            <div className="space-y-2">
              <Label>服務人員</Label>
              <Select
                value={selectedStaff?.id || 'none'}
                onValueChange={(value) => {
                  if (value === 'none') {
                    setSelectedStaff(null);
                  } else {
                    const staff = mockStaff.find((s) => s.id === value);
                    setSelectedStaff(staff || null);
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="選擇服務人員（選填）" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">不指定</SelectItem>
                  {availableStaff.map((staff) => (
                    <SelectItem key={staff.id} value={staff.id}>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={staff.avatar} />
                          <AvatarFallback>{staff.name[0]}</AvatarFallback>
                        </Avatar>
                        <span>{staff.name}</span>
                        <span className="text-muted-foreground text-xs">
                          ({staff.title})
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Date and Time Selection */}
            <div className="grid grid-cols-2 gap-4">
              {/* Date */}
              <div className="space-y-2">
                <Label>日期 *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !selectedDate && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {selectedDate ? (
                        format(selectedDate, 'M月d日 (EEE)', { locale: zhTW })
                      ) : (
                        '選擇日期'
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      disabled={(date) => {
                        const today = new Date();
                        today.setHours(0, 0, 0, 0);
                        return date < today;
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Time */}
              <div className="space-y-2">
                <Label>時間 *</Label>
                <Select
                  value={selectedTime}
                  onValueChange={setSelectedTime}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="選擇時間" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableTimeSlots.length === 0 ? (
                      <div className="p-2 text-center text-muted-foreground text-sm">
                        此日期無可用時段
                      </div>
                    ) : (
                      availableTimeSlots.map((time) => (
                        <SelectItem key={time} value={time}>
                          {time}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label>備註</Label>
              <Input
                placeholder="輸入備註..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            {/* Summary */}
            {selectedService && (
              <div className="p-4 bg-muted/50 rounded-lg space-y-2">
                <h4 className="font-medium text-sm">預約摘要</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="text-muted-foreground">服務金額</div>
                  <div className="text-right">${selectedService.price}</div>
                  <div className="text-muted-foreground">訂金（{selectedService.depositRate * 100}%）</div>
                  <div className="text-right text-primary font-medium">${depositAmount}</div>
                </div>
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="flex-shrink-0 pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={handleSubmit}>
            建立預約
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
