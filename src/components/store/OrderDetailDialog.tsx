import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from '@/components/store/OrderStatusBadge';
import { OrderStatus, type StoreOrder } from '@/types/store';
import {
  calculateRefund,
  formatCurrency,
  formatDate,
  formatDateTime,
  getRefundMethodLabel,
} from '@/lib/refundUtils';
import {
  Calendar,
  Clock,
  Phone,
  Mail,
  User,
  Check,
  X,
  CheckCircle,
  XCircle,
  AlertCircle,
  DollarSign,
  CreditCard,
  FileText,
} from 'lucide-react';

interface OrderDetailDialogProps {
  order: StoreOrder | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm?: (order: StoreOrder) => void;
  onReject?: (order: StoreOrder, reason: string) => void;
  onComplete?: (order: StoreOrder) => void;
  onCancel?: (order: StoreOrder, reason: string) => void;
  onNoShow?: (order: StoreOrder) => void;
}

type DialogMode = 'view' | 'confirm' | 'reject' | 'complete' | 'cancel' | 'no_show';

export default function OrderDetailDialog({
  order,
  open,
  onOpenChange,
  onConfirm,
  onReject,
  onComplete,
  onCancel,
  onNoShow,
}: OrderDetailDialogProps) {
  const [mode, setMode] = useState<DialogMode>('view');
  const [reason, setReason] = useState('');

  if (!order) return null;

  const isPending = order.status === OrderStatus.PENDING_CONFIRMATION;
  const isUpcoming = order.status === OrderStatus.UPCOMING;

  const handleClose = () => {
    setMode('view');
    setReason('');
    onOpenChange(false);
  };

  const handleConfirm = () => {
    onConfirm?.(order);
    handleClose();
  };

  const handleReject = () => {
    onReject?.(order, reason);
    handleClose();
  };

  const handleComplete = () => {
    onComplete?.(order);
    handleClose();
  };

  const handleCancel = () => {
    onCancel?.(order, reason);
    handleClose();
  };

  const handleNoShow = () => {
    onNoShow?.(order);
    handleClose();
  };

  // 計算退款資訊（用於取消預覽）
  const refundInfo = calculateRefund(order.depositAmount, order.appointmentDate);

  const renderContent = () => {
    switch (mode) {
      case 'confirm':
        return (
          <>
            <DialogHeader>
              <DialogTitle>確認預約</DialogTitle>
              <DialogDescription>
                確認此預約後，客戶將收到確認通知。
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-800 font-medium">即將確認以下預約：</p>
                <p className="text-green-700 mt-2">
                  {order.serviceName} - {order.customerName}
                </p>
                <p className="text-green-600 text-sm mt-1">
                  {formatDate(order.appointmentDate)} {order.appointmentTime}
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setMode('view')}>
                返回
              </Button>
              <Button
                className="bg-green-600 hover:bg-green-700"
                onClick={handleConfirm}
              >
                <Check className="h-4 w-4 mr-1" />
                確認預約
              </Button>
            </DialogFooter>
          </>
        );

      case 'reject':
        return (
          <>
            <DialogHeader>
              <DialogTitle>拒絕預約</DialogTitle>
              <DialogDescription>
                拒絕此預約後，訂金將全額退還給客戶。
              </DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-800 font-medium">退款資訊：</p>
                <p className="text-red-700 mt-2">
                  退款金額：{formatCurrency(order.depositAmount)}（全額）
                </p>
                <p className="text-red-600 text-sm mt-1">退款方式：信用卡刷退</p>
              </div>
              <div>
                <Label htmlFor="rejectReason">拒絕原因</Label>
                <Input
                  id="rejectReason"
                  placeholder="請輸入拒絕原因..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="mt-1.5"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setMode('view')}>
                返回
              </Button>
              <Button variant="destructive" onClick={handleReject}>
                <X className="h-4 w-4 mr-1" />
                確定拒絕
              </Button>
            </DialogFooter>
          </>
        );

      case 'complete':
        return (
          <>
            <DialogHeader>
              <DialogTitle>完成服務</DialogTitle>
              <DialogDescription>確認此服務已完成。</DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-800 font-medium">服務完成確認：</p>
                <p className="text-green-700 mt-2">
                  {order.serviceName} - {order.customerName}
                </p>
                <p className="text-green-600 text-sm mt-1">
                  待收款：{formatCurrency(order.remainingAmount)}
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setMode('view')}>
                返回
              </Button>
              <Button
                className="bg-green-600 hover:bg-green-700"
                onClick={handleComplete}
              >
                <CheckCircle className="h-4 w-4 mr-1" />
                確認完成
              </Button>
            </DialogFooter>
          </>
        );

      case 'cancel':
        return (
          <>
            <DialogHeader>
              <DialogTitle>取消預約</DialogTitle>
              <DialogDescription>
                根據取消時間計算退款金額。
              </DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-4">
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <p className="text-orange-800 font-medium">退款計算：</p>
                <p className="text-orange-700 mt-2">
                  退款金額：{formatCurrency(refundInfo.refundAmount)}（
                  {refundInfo.refundPercentage}%）
                </p>
                <p className="text-orange-600 text-sm mt-1">
                  退款方式：{getRefundMethodLabel(refundInfo.refundMethod)}
                </p>
                <p className="text-orange-600 text-xs mt-2">
                  {refundInfo.description}
                </p>
              </div>
              <div>
                <Label htmlFor="cancelReason">取消原因</Label>
                <Input
                  id="cancelReason"
                  placeholder="請輸入取消原因..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="mt-1.5"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setMode('view')}>
                返回
              </Button>
              <Button
                variant="outline"
                className="text-orange-600 border-orange-300 hover:bg-orange-50"
                onClick={handleCancel}
              >
                <XCircle className="h-4 w-4 mr-1" />
                確定取消
              </Button>
            </DialogFooter>
          </>
        );

      case 'no_show':
        return (
          <>
            <DialogHeader>
              <DialogTitle>標記爽約</DialogTitle>
              <DialogDescription>
                客戶未到場，訂金將不予退還。
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-800 font-medium">爽約處理：</p>
                <p className="text-red-700 mt-2">
                  客戶：{order.customerName}
                </p>
                <p className="text-red-600 text-sm mt-1">
                  訂金 {formatCurrency(order.depositAmount)} 不予退還
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setMode('view')}>
                返回
              </Button>
              <Button variant="destructive" onClick={handleNoShow}>
                <AlertCircle className="h-4 w-4 mr-1" />
                確認爽約
              </Button>
            </DialogFooter>
          </>
        );

      default:
        return (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                訂單詳情
                <span className="text-sm font-normal text-muted-foreground">
                  {order.orderNumber}
                </span>
              </DialogTitle>
            </DialogHeader>

            <div className="py-4 space-y-4">
              {/* 狀態 */}
              <div className="flex items-center gap-2">
                <OrderStatusBadge status={order.status} />
                <PaymentStatusBadge status={order.paymentStatus} />
              </div>

              <Separator />

              {/* 服務資訊 */}
              <div>
                <h4 className="font-semibold text-sm text-muted-foreground mb-2">
                  服務資訊
                </h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{order.serviceName}</span>
                    <span className="text-muted-foreground">
                      ({order.serviceCategory})
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>{formatDate(order.appointmentDate)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span>
                        {order.appointmentTime} ({order.duration} 分鐘)
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* 客戶資訊 */}
              <div>
                <h4 className="font-semibold text-sm text-muted-foreground mb-2">
                  客戶資訊
                </h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{order.customerName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{order.customerPhone}</span>
                  </div>
                  {order.customerEmail && (
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span>{order.customerEmail}</span>
                    </div>
                  )}
                </div>
              </div>

              <Separator />

              {/* 金額資訊 */}
              <div>
                <h4 className="font-semibold text-sm text-muted-foreground mb-2">
                  金額資訊
                </h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <span>服務總價</span>
                    </div>
                    <span className="font-medium">
                      {formatCurrency(order.originalPrice)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-muted-foreground" />
                      <span>已付訂金</span>
                    </div>
                    <span className="text-primary font-medium">
                      {formatCurrency(order.depositAmount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t pt-2">
                    <span className="font-semibold">待收款</span>
                    <span className="font-bold text-lg text-primary">
                      {formatCurrency(order.remainingAmount)}
                    </span>
                  </div>
                  {order.refundAmount !== undefined && (
                    <div className="flex items-center justify-between text-destructive">
                      <span>已退款</span>
                      <span className="font-medium">
                        {formatCurrency(order.refundAmount)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* 時間戳記 */}
              <div className="text-xs text-muted-foreground space-y-1">
                <p>建立時間：{formatDateTime(order.createdAt)}</p>
                {order.confirmedAt && (
                  <p>確認時間：{formatDateTime(order.confirmedAt)}</p>
                )}
                {order.completedAt && (
                  <p>完成時間：{formatDateTime(order.completedAt)}</p>
                )}
                {order.cancelledAt && (
                  <p>取消時間：{formatDateTime(order.cancelledAt)}</p>
                )}
              </div>

              {/* 備註 */}
              {order.notes && (
                <div className="bg-muted/50 p-3 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    備註：{order.notes}
                  </p>
                </div>
              )}

              {/* 取消原因 */}
              {order.cancellationReason && (
                <div className="bg-destructive/10 p-3 rounded-lg">
                  <p className="text-sm text-destructive">
                    取消原因：{order.cancellationReason}
                  </p>
                </div>
              )}
            </div>

            <DialogFooter className="flex-wrap gap-2">
              <Button variant="outline" onClick={handleClose}>
                關閉
              </Button>

              {isPending && (
                <>
                  <Button
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() => setMode('confirm')}
                  >
                    <Check className="h-4 w-4 mr-1" />
                    確認預約
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => setMode('reject')}
                  >
                    <X className="h-4 w-4 mr-1" />
                    拒絕
                  </Button>
                </>
              )}

              {isUpcoming && (
                <>
                  <Button
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() => setMode('complete')}
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    完成服務
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setMode('cancel')}
                  >
                    <XCircle className="h-4 w-4 mr-1" />
                    取消
                  </Button>
                  <Button
                    variant="outline"
                    className="text-orange-600 border-orange-300 hover:bg-orange-50"
                    onClick={() => setMode('no_show')}
                  >
                    <AlertCircle className="h-4 w-4 mr-1" />
                    爽約
                  </Button>
                </>
              )}
            </DialogFooter>
          </>
        );
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        {renderContent()}
      </DialogContent>
    </Dialog>
  );
}
