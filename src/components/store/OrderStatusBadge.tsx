import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { OrderStatus, PaymentStatus } from '@/types/store';

interface OrderStatusBadgeProps {
  status: OrderStatus;
  className?: string;
}

export function OrderStatusBadge({ status, className }: OrderStatusBadgeProps) {
  const statusConfig: Record<
    OrderStatus,
    { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }
  > = {
    [OrderStatus.PENDING_CONFIRMATION]: {
      label: '待確認',
      variant: 'default',
    },
    [OrderStatus.UPCOMING]: {
      label: '即將到來',
      variant: 'secondary',
    },
    [OrderStatus.COMPLETED]: {
      label: '已完成',
      variant: 'outline',
    },
    [OrderStatus.CANCELLED_BY_CUSTOMER]: {
      label: '顧客取消',
      variant: 'destructive',
    },
    [OrderStatus.CANCELLED_BY_STORE]: {
      label: '店家取消',
      variant: 'destructive',
    },
    [OrderStatus.NO_SHOW]: {
      label: '爽約',
      variant: 'destructive',
    },
  };

  const config = statusConfig[status];

  return (
    <Badge variant={config.variant} className={cn(className)}>
      {config.label}
    </Badge>
  );
}

interface PaymentStatusBadgeProps {
  status: PaymentStatus;
  className?: string;
}

export function PaymentStatusBadge({
  status,
  className,
}: PaymentStatusBadgeProps) {
  const statusConfig: Record<
    PaymentStatus,
    { label: string; className: string }
  > = {
    [PaymentStatus.UNPAID]: {
      label: '未付款',
      className: 'bg-gray-100 text-gray-700 border-gray-200',
    },
    [PaymentStatus.DEPOSIT_PAID]: {
      label: '已付訂金',
      className: 'bg-blue-100 text-blue-700 border-blue-200',
    },
    [PaymentStatus.FULLY_PAID]: {
      label: '已付全額',
      className: 'bg-green-100 text-green-700 border-green-200',
    },
    [PaymentStatus.PARTIAL_REFUND]: {
      label: '部分退款',
      className: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    },
    [PaymentStatus.FULL_REFUND]: {
      label: '全額退款',
      className: 'bg-orange-100 text-orange-700 border-orange-200',
    },
  };

  const config = statusConfig[status];

  return (
    <Badge variant="outline" className={cn(config.className, className)}>
      {config.label}
    </Badge>
  );
}
