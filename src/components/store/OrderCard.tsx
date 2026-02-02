import { cn } from '@/lib/utils';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from '@/components/store/OrderStatusBadge';
import { OrderStatus, type StoreOrder } from '@/types/store';
import {
  formatCurrency,
  getRelativeDateLabel,
} from '@/lib/refundUtils';
import {
  Calendar,
  Clock,
  Phone,
  User,
  Check,
  X,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
} from 'lucide-react';

interface OrderCardProps {
  order: StoreOrder;
  onView?: (order: StoreOrder) => void;
  onConfirm?: (order: StoreOrder) => void;
  onReject?: (order: StoreOrder) => void;
  onComplete?: (order: StoreOrder) => void;
  onCancel?: (order: StoreOrder) => void;
  onNoShow?: (order: StoreOrder) => void;
}

export default function OrderCard({
  order,
  onView,
  onConfirm,
  onReject,
  onComplete,
  onCancel,
  onNoShow,
}: OrderCardProps) {
  const isPending = order.status === OrderStatus.PENDING_CONFIRMATION;
  const isUpcoming = order.status === OrderStatus.UPCOMING;
  const isCompleted = order.status === OrderStatus.COMPLETED;
  const isCancelled =
    order.status === OrderStatus.CANCELLED_BY_CUSTOMER ||
    order.status === OrderStatus.CANCELLED_BY_STORE ||
    order.status === OrderStatus.NO_SHOW;

  const dateLabel = getRelativeDateLabel(order.appointmentDate);
  const isToday = dateLabel === '今天';

  return (
    <Card
      className={cn(
        'transition-shadow hover:shadow-md',
        isPending && 'border-primary/50 bg-primary/5',
        isToday && isUpcoming && 'border-green-500/50 bg-green-50/50'
      )}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-muted-foreground mb-1">
              {order.orderNumber}
            </p>
            <h3 className="font-semibold text-lg">{order.serviceName}</h3>
            <Badge variant="outline" className="mt-1">
              {order.serviceCategory}
            </Badge>
          </div>
          <div className="flex flex-col items-end gap-1">
            <OrderStatusBadge status={order.status} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* 預約時間 */}
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span
              className={cn(
                'font-medium',
                isToday && isUpcoming && 'text-green-600'
              )}
            >
              {dateLabel}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span>{order.appointmentTime}</span>
            <span className="text-muted-foreground">
              ({order.duration} 分鐘)
            </span>
          </div>
        </div>

        {/* 客戶資訊 */}
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{order.customerName}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">{order.customerPhone}</span>
          </div>
        </div>

        {/* 金額資訊 */}
        <div className="flex items-center justify-between text-sm pt-2 border-t">
          <div className="space-y-1">
            <p className="text-muted-foreground">
              總金額：
              <span className="font-semibold text-foreground">
                {formatCurrency(order.originalPrice)}
              </span>
            </p>
            <p className="text-muted-foreground">
              已付訂金：
              <span className="text-primary font-medium">
                {formatCurrency(order.depositAmount)}
              </span>
            </p>
          </div>
          {(isUpcoming || isPending) && (
            <div className="text-right">
              <p className="text-xs text-muted-foreground">待收款</p>
              <p className="text-lg font-bold text-primary">
                {formatCurrency(order.remainingAmount)}
              </p>
            </div>
          )}
          {isCancelled && order.refundAmount !== undefined && (
            <div className="text-right">
              <p className="text-xs text-muted-foreground">已退款</p>
              <p className="text-lg font-bold text-destructive">
                {formatCurrency(order.refundAmount)}
              </p>
            </div>
          )}
        </div>

        {/* 備註 */}
        {order.notes && (
          <p className="text-sm text-muted-foreground bg-muted/50 p-2 rounded">
            {order.notes}
          </p>
        )}

        {/* 取消原因 */}
        {isCancelled && order.cancellationReason && (
          <p className="text-sm text-destructive bg-destructive/10 p-2 rounded">
            取消原因：{order.cancellationReason}
          </p>
        )}
      </CardContent>

      <CardFooter className="pt-2 border-t flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => onView?.(order)}>
          <Eye className="h-4 w-4 mr-1" />
          查看詳情
        </Button>

        {isPending && (
          <>
            <Button
              size="sm"
              className="bg-green-600 hover:bg-green-700"
              onClick={() => onConfirm?.(order)}
            >
              <Check className="h-4 w-4 mr-1" />
              確認預約
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => onReject?.(order)}
            >
              <X className="h-4 w-4 mr-1" />
              拒絕
            </Button>
          </>
        )}

        {isUpcoming && (
          <>
            <Button
              size="sm"
              className="bg-green-600 hover:bg-green-700"
              onClick={() => onComplete?.(order)}
            >
              <CheckCircle className="h-4 w-4 mr-1" />
              完成服務
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onCancel?.(order)}
            >
              <XCircle className="h-4 w-4 mr-1" />
              取消
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-orange-600 border-orange-300 hover:bg-orange-50"
              onClick={() => onNoShow?.(order)}
            >
              <AlertCircle className="h-4 w-4 mr-1" />
              爽約
            </Button>
          </>
        )}
      </CardFooter>
    </Card>
  );
}
