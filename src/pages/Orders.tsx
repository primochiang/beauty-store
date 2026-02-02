import { useState, useMemo } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import OrderCard from '@/components/store/OrderCard';
import OrderDetailDialog from '@/components/store/OrderDetailDialog';
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from '@/components/store/OrderStatusBadge';
import { OrderStatus, type StoreOrder, type OrderTabType } from '@/types/store';
import { mockOrders } from '@/lib/mockStoreData';
import {
  formatCurrency,
  getRelativeDateLabel,
} from '@/lib/refundUtils';
import {
  Search,
  LayoutGrid,
  List,
  Eye,
  Check,
  X,
  CheckCircle,
  XCircle,
  AlertCircle,
} from 'lucide-react';

type ViewMode = 'card' | 'list';

export default function Orders() {
  const [orders, setOrders] = useState<StoreOrder[]>(mockOrders);
  const [activeTab, setActiveTab] = useState<OrderTabType>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<StoreOrder | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('card');

  // 根據 Tab 篩選訂單
  const getOrdersByTab = (tab: OrderTabType) => {
    switch (tab) {
      case 'pending':
        return orders.filter(
          (o) => o.status === OrderStatus.PENDING_CONFIRMATION
        );
      case 'upcoming':
        return orders.filter((o) => o.status === OrderStatus.UPCOMING);
      case 'completed':
        return orders.filter((o) => o.status === OrderStatus.COMPLETED);
      case 'cancelled':
        return orders.filter(
          (o) =>
            o.status === OrderStatus.CANCELLED_BY_CUSTOMER ||
            o.status === OrderStatus.CANCELLED_BY_STORE ||
            o.status === OrderStatus.NO_SHOW
        );
      default:
        return [];
    }
  };

  // 搜尋過濾
  const filteredOrders = useMemo(() => {
    const tabOrders = getOrdersByTab(activeTab);
    if (!searchQuery.trim()) return tabOrders;

    const query = searchQuery.toLowerCase();
    return tabOrders.filter(
      (order) =>
        order.customerName.toLowerCase().includes(query) ||
        order.customerPhone.includes(query) ||
        order.serviceName.toLowerCase().includes(query) ||
        order.orderNumber.toLowerCase().includes(query)
    );
  }, [orders, activeTab, searchQuery]);

  // 計算各 Tab 數量
  const tabCounts = useMemo(() => {
    return {
      pending: orders.filter(
        (o) => o.status === OrderStatus.PENDING_CONFIRMATION
      ).length,
      upcoming: orders.filter((o) => o.status === OrderStatus.UPCOMING).length,
      completed: orders.filter((o) => o.status === OrderStatus.COMPLETED)
        .length,
      cancelled: orders.filter(
        (o) =>
          o.status === OrderStatus.CANCELLED_BY_CUSTOMER ||
          o.status === OrderStatus.CANCELLED_BY_STORE ||
          o.status === OrderStatus.NO_SHOW
      ).length,
    };
  }, [orders]);

  // 處理訂單操作
  const handleViewOrder = (order: StoreOrder) => {
    setSelectedOrder(order);
    setDialogOpen(true);
  };

  const handleConfirmOrder = (order: StoreOrder) => {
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
  };

  const handleRejectOrder = (order: StoreOrder, reason: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id
          ? {
              ...o,
              status: OrderStatus.CANCELLED_BY_STORE,
              cancellationReason: reason || '店家拒絕預約',
              cancelledAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              refundAmount: o.depositAmount,
            }
          : o
      )
    );
  };

  const handleCompleteOrder = (order: StoreOrder) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id
          ? {
              ...o,
              status: OrderStatus.COMPLETED,
              completedAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              remainingAmount: 0,
            }
          : o
      )
    );
  };

  const handleCancelOrder = (order: StoreOrder, reason: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id
          ? {
              ...o,
              status: OrderStatus.CANCELLED_BY_STORE,
              cancellationReason: reason || '店家取消預約',
              cancelledAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }
          : o
      )
    );
  };

  const handleNoShowOrder = (order: StoreOrder) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id
          ? {
              ...o,
              status: OrderStatus.NO_SHOW,
              cancelledAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              notes: '顧客未到場，訂金不退還',
            }
          : o
      )
    );
  };

  const renderOrderContent = (emptyMessage: string) => {
    if (filteredOrders.length === 0) {
      return (
        <div className="text-center py-12 text-muted-foreground">
          <p>{emptyMessage}</p>
        </div>
      );
    }

    if (viewMode === 'list') {
      return (
        <OrderTableView
          orders={filteredOrders}
          onView={handleViewOrder}
          onConfirm={activeTab === 'pending' ? handleConfirmOrder : undefined}
          onReject={activeTab === 'pending' ? (o) => handleRejectOrder(o, '') : undefined}
          onComplete={activeTab === 'upcoming' ? handleCompleteOrder : undefined}
          onCancel={activeTab === 'upcoming' ? (o) => handleCancelOrder(o, '') : undefined}
          onNoShow={activeTab === 'upcoming' ? handleNoShowOrder : undefined}
        />
      );
    }

    return (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredOrders.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            onView={handleViewOrder}
            onConfirm={activeTab === 'pending' ? handleConfirmOrder : undefined}
            onReject={activeTab === 'pending' ? (o) => handleRejectOrder(o, '') : undefined}
            onComplete={activeTab === 'upcoming' ? handleCompleteOrder : undefined}
            onCancel={activeTab === 'upcoming' ? (o) => handleCancelOrder(o, '') : undefined}
            onNoShow={activeTab === 'upcoming' ? handleNoShowOrder : undefined}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold">預約管理</h1>
          <p className="text-muted-foreground mt-1">
            管理店家的所有預約訂單
          </p>
        </div>
        {/* 檢視模式切換 */}
        <div className="flex items-center gap-1 border rounded-lg p-1">
          <Button
            variant={viewMode === 'card' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('card')}
            className="h-8 px-3"
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('list')}
            className="h-8 px-3"
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* 搜尋欄 */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="搜尋客戶姓名、電話、服務名稱或訂單編號..."
          className="pl-10"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as OrderTabType)}
      >
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="pending" className="gap-2">
            待確認
            {tabCounts.pending > 0 && (
              <Badge variant="destructive" className="h-5 min-w-5 p-0 flex items-center justify-center text-xs">
                {tabCounts.pending}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="upcoming" className="gap-2">
            即將到來
            {tabCounts.upcoming > 0 && (
              <Badge variant="secondary" className="h-5 min-w-5 p-0 flex items-center justify-center text-xs">
                {tabCounts.upcoming}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="completed" className="gap-2">
            已完成
            <Badge variant="outline" className="h-5 min-w-5 p-0 flex items-center justify-center text-xs">
              {tabCounts.completed}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="cancelled" className="gap-2">
            已取消
            <Badge variant="outline" className="h-5 min-w-5 p-0 flex items-center justify-center text-xs">
              {tabCounts.cancelled}
            </Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-6">
          {renderOrderContent('目前沒有待確認的訂單')}
        </TabsContent>

        <TabsContent value="upcoming" className="mt-6">
          {renderOrderContent('目前沒有即將到來的訂單')}
        </TabsContent>

        <TabsContent value="completed" className="mt-6">
          {renderOrderContent('目前沒有已完成的訂單')}
        </TabsContent>

        <TabsContent value="cancelled" className="mt-6">
          {renderOrderContent('目前沒有已取消的訂單')}
        </TabsContent>
      </Tabs>

      {/* 訂單詳情對話框 */}
      <OrderDetailDialog
        order={selectedOrder}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onConfirm={handleConfirmOrder}
        onReject={handleRejectOrder}
        onComplete={handleCompleteOrder}
        onCancel={handleCancelOrder}
        onNoShow={handleNoShowOrder}
      />
    </div>
  );
}

// 訂單表格檢視元件
interface OrderTableViewProps {
  orders: StoreOrder[];
  onView?: (order: StoreOrder) => void;
  onConfirm?: (order: StoreOrder) => void;
  onReject?: (order: StoreOrder) => void;
  onComplete?: (order: StoreOrder) => void;
  onCancel?: (order: StoreOrder) => void;
  onNoShow?: (order: StoreOrder) => void;
}

function OrderTableView({
  orders,
  onView,
  onConfirm,
  onReject,
  onComplete,
  onCancel,
  onNoShow,
}: OrderTableViewProps) {
  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>訂單編號</TableHead>
            <TableHead>服務</TableHead>
            <TableHead>客戶</TableHead>
            <TableHead>預約時間</TableHead>
            <TableHead>金額</TableHead>
            <TableHead>狀態</TableHead>
            <TableHead className="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="font-mono text-xs">
                {order.orderNumber}
              </TableCell>
              <TableCell>
                <div>
                  <p className="font-medium">{order.serviceName}</p>
                  <p className="text-xs text-muted-foreground">
                    {order.serviceCategory}
                  </p>
                </div>
              </TableCell>
              <TableCell>
                <div>
                  <p className="font-medium">{order.customerName}</p>
                  <p className="text-xs text-muted-foreground">
                    {order.customerPhone}
                  </p>
                </div>
              </TableCell>
              <TableCell>
                <div>
                  <p className="font-medium">
                    {getRelativeDateLabel(order.appointmentDate)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {order.appointmentTime}
                  </p>
                </div>
              </TableCell>
              <TableCell>
                <div>
                  <p className="font-medium">
                    {formatCurrency(order.originalPrice)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    訂金 {formatCurrency(order.depositAmount)}
                  </p>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex flex-col gap-1">
                  <OrderStatusBadge status={order.status} />
                  <PaymentStatusBadge status={order.paymentStatus} />
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => onView?.(order)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  {onConfirm && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                      onClick={() => onConfirm(order)}
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                  )}
                  {onReject && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => onReject(order)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                  {onComplete && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                      onClick={() => onComplete(order)}
                    >
                      <CheckCircle className="h-4 w-4" />
                    </Button>
                  )}
                  {onCancel && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-foreground"
                      onClick={() => onCancel(order)}
                    >
                      <XCircle className="h-4 w-4" />
                    </Button>
                  )}
                  {onNoShow && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-orange-500 hover:text-orange-600 hover:bg-orange-50"
                      onClick={() => onNoShow(order)}
                    >
                      <AlertCircle className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
