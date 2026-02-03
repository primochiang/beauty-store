import { cn } from '@/lib/utils';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { type StoreCustomer } from '@/types/store';
import { formatCurrency, formatShortDate } from '@/lib/refundUtils';
import { getStaffById, getActiveStaff } from '@/lib/mockStoreData';
import {
  Phone,
  Mail,
  Star,
  Calendar,
  ShoppingBag,
  AlertTriangle,
  Eye,
  MessageSquare,
  UserCog,
} from 'lucide-react';

interface CustomerCardProps {
  customer: StoreCustomer;
  onView?: (customer: StoreCustomer) => void;
  onToggleVIP?: (customer: StoreCustomer, isVIP: boolean) => void;
  onAssignStaff?: (customer: StoreCustomer, staffId: string | undefined) => void;
}

export default function CustomerCard({
  customer,
  onView,
  onToggleVIP,
  onAssignStaff,
}: CustomerCardProps) {
  const hasWarning = customer.noShowCount > 0 || customer.cancelledOrders > 2;
  const assignedStaff = customer.assignedStaffId ? getStaffById(customer.assignedStaffId) : null;
  const activeStaff = getActiveStaff();

  return (
    <Card
      className={cn(
        'transition-shadow hover:shadow-md',
        customer.isVIP && 'border-primary/50 bg-primary/5',
        hasWarning && !customer.isVIP && 'border-orange-300/50'
      )}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start gap-4">
          <Avatar className="h-12 w-12">
            <AvatarImage src={customer.avatar} />
            <AvatarFallback>{customer.name[0]}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-lg truncate">{customer.name}</h3>
              {customer.isVIP && (
                <Badge className="bg-primary text-primary-foreground">
                  <Star className="h-3 w-3 mr-1" />
                  VIP
                </Badge>
              )}
              {hasWarning && (
                <Badge variant="outline" className="text-orange-600 border-orange-300">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  需注意
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap gap-1 mt-1">
              {customer.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* 聯絡資訊 */}
        <div className="flex flex-col gap-1 text-sm">
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-muted-foreground" />
            <span>{customer.phone}</span>
          </div>
          {customer.email && (
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground truncate">
                {customer.email}
              </span>
            </div>
          )}
        </div>

        {/* 訂單統計 */}
        <div className="grid grid-cols-3 gap-2 text-center text-sm border-t pt-3">
          <div>
            <p className="text-muted-foreground">總預約</p>
            <p className="font-semibold text-lg">{customer.totalOrders}</p>
          </div>
          <div>
            <p className="text-muted-foreground">已完成</p>
            <p className="font-semibold text-lg text-green-600">
              {customer.completedOrders}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">爽約</p>
            <p
              className={cn(
                'font-semibold text-lg',
                customer.noShowCount > 0 && 'text-destructive'
              )}
            >
              {customer.noShowCount}
            </p>
          </div>
        </div>

        {/* 消費資訊 */}
        <div className="flex items-center justify-between text-sm border-t pt-3">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">累計消費</span>
          </div>
          <span className="font-semibold text-primary">
            {formatCurrency(customer.totalSpent)}
          </span>
        </div>

        {/* 最後造訪 */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">最後造訪</span>
          </div>
          <span>{formatShortDate(customer.lastVisitDate)}</span>
        </div>

        {/* 指派服務人員 */}
        <div className="flex items-center justify-between text-sm border-t pt-3">
          <div className="flex items-center gap-2">
            <UserCog className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">指派人員</span>
          </div>
          <Select
            value={customer.assignedStaffId || 'none'}
            onValueChange={(value) => onAssignStaff?.(customer, value === 'none' ? undefined : value)}
          >
            <SelectTrigger className="w-[140px] h-8 text-sm">
              <SelectValue placeholder="選擇人員">
                {assignedStaff ? assignedStaff.name : '未指派'}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">未指派</SelectItem>
              {activeStaff.map((staff) => (
                <SelectItem key={staff.id} value={staff.id}>
                  {staff.name} ({staff.title})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* 備註 */}
        {customer.notes && (
          <div className="flex items-start gap-2 text-sm bg-muted/50 p-2 rounded">
            <MessageSquare className="h-4 w-4 text-muted-foreground mt-0.5" />
            <p className="text-muted-foreground">{customer.notes}</p>
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-2 border-t flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Switch
            id={`vip-${customer.id}`}
            checked={customer.isVIP}
            onCheckedChange={(checked) => onToggleVIP?.(customer, checked)}
          />
          <Label
            htmlFor={`vip-${customer.id}`}
            className="text-sm cursor-pointer"
          >
            VIP
          </Label>
        </div>
        <Button variant="outline" size="sm" onClick={() => onView?.(customer)}>
          <Eye className="h-4 w-4 mr-1" />
          查看詳情
        </Button>
      </CardFooter>
    </Card>
  );
}
