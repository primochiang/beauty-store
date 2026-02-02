import { useMemo, useState } from 'react';
import { Link } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import StoreStatsCard from '@/components/store/StoreStatsCard';
import { OrderStatusBadge } from '@/components/store/OrderStatusBadge';
import OrderDetailDialog from '@/components/store/OrderDetailDialog';
import { OrderStatus, type StoreOrder } from '@/types/store';
import {
  mockOrders,
  mockDashboardStats,
  getTodayOrders,
  getPendingOrders,
  getUpcomingOrders,
} from '@/lib/mockStoreData';
import { formatCurrency, getRelativeDateLabel } from '@/lib/refundUtils';
import {
  CalendarDays,
  Clock,
  DollarSign,
  Users,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  Bell,
  TrendingUp,
} from 'lucide-react';

export default function Dashboard() {
  const [orders, setOrders] = useState<StoreOrder[]>(mockOrders);
  const [selectedOrder, setSelectedOrder] = useState<StoreOrder | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const stats = mockDashboardStats;

  // 計算今日訂單
  const todayOrders = useMemo(() => getTodayOrders(), []);
  const pendingOrders = useMemo(
    () => orders.filter((o) => o.status === OrderStatus.PENDING_CONFIRMATION),
    [orders]
  );
  const upcomingOrders = useMemo(
    () =>
      orders
        .filter((o) => o.status === OrderStatus.UPCOMING)
        .sort(
          (a, b) =>
            new Date(`${a.appointmentDate}T${a.appointmentTime}`).getTime() -
            new Date(`${b.appointmentDate}T${b.appointmentTime}`).getTime()
        )
        .slice(0, 5),
    [orders]
  );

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-bold">店家總覽</h1>
        <p className="text-muted-foreground mt-1">
          歡迎回來！以下是您店家的最新狀況
        </p>
      </div>

      {/* 待確認訂單提醒 */}
      {pendingOrders.length > 0 && (
        <Card className="border-primary/50 bg-primary/5">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-primary/10">
                <Bell className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">
                  您有 {pendingOrders.length} 筆訂單待確認
                </p>
                <p className="text-sm text-muted-foreground">
                  請盡快確認或拒絕預約
                </p>
              </div>
            </div>
            <Link href="/orders">
              <Button size="sm">
                立即處理
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* 統計卡片 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StoreStatsCard
          title="今日預約"
          value={stats.todayOrders}
          description={`已完成 ${stats.completedToday} 筆`}
          icon={CalendarDays}
          iconClassName="text-primary"
        />
        <StoreStatsCard
          title="今日營收"
          value={formatCurrency(stats.todayRevenue)}
          description="不含未完成訂單"
          icon={DollarSign}
          iconClassName="text-green-600"
        />
        <StoreStatsCard
          title="待確認訂單"
          value={stats.pendingConfirmation}
          description="需要您的處理"
          icon={AlertCircle}
          iconClassName={
            stats.pendingConfirmation > 0 ? 'text-orange-500' : 'text-muted-foreground'
          }
        />
        <StoreStatsCard
          title="本月營收"
          value={formatCurrency(stats.monthlyRevenue)}
          description={`共 ${stats.monthlyOrders} 筆訂單`}
          icon={TrendingUp}
          iconClassName="text-blue-600"
          trend={{
            value: 12,
            label: '較上月',
            isPositive: true,
          }}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 待確認訂單 */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">待確認訂單</CardTitle>
            {pendingOrders.length > 0 && (
              <Badge variant="destructive">{pendingOrders.length}</Badge>
            )}
          </CardHeader>
          <CardContent>
            {pendingOrders.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
                <p>沒有待確認的訂單</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingOrders.slice(0, 3).map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-muted/50 cursor-pointer transition-colors"
                    onClick={() => handleViewOrder(order)}
                  >
                    <div>
                      <p className="font-medium">{order.serviceName}</p>
                      <p className="text-sm text-muted-foreground">
                        {order.customerName} · {getRelativeDateLabel(order.appointmentDate)}{' '}
                        {order.appointmentTime}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-primary">
                        {formatCurrency(order.originalPrice)}
                      </p>
                      <OrderStatusBadge status={order.status} className="mt-1" />
                    </div>
                  </div>
                ))}
                {pendingOrders.length > 3 && (
                  <Link href="/orders">
                    <Button variant="outline" className="w-full">
                      查看全部 ({pendingOrders.length})
                      <ArrowRight className="h-4 w-4 ml-1" />
                    </Button>
                  </Link>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 即將到來的預約 */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">即將到來的預約</CardTitle>
            <Link href="/orders?tab=upcoming">
              <Button variant="ghost" size="sm">
                查看全部
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {upcomingOrders.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CalendarDays className="h-8 w-8 mx-auto mb-2" />
                <p>沒有即將到來的預約</p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingOrders.map((order) => {
                  const isToday = getRelativeDateLabel(order.appointmentDate) === '今天';
                  return (
                    <div
                      key={order.id}
                      className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                        isToday
                          ? 'bg-green-50 border-green-200 hover:bg-green-100'
                          : 'bg-card hover:bg-muted/50'
                      }`}
                      onClick={() => handleViewOrder(order)}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`p-2 rounded-full ${
                            isToday ? 'bg-green-100' : 'bg-muted'
                          }`}
                        >
                          <Clock
                            className={`h-4 w-4 ${
                              isToday ? 'text-green-600' : 'text-muted-foreground'
                            }`}
                          />
                        </div>
                        <div>
                          <p className="font-medium">{order.serviceName}</p>
                          <p className="text-sm text-muted-foreground">
                            {order.customerName}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p
                          className={`font-medium ${
                            isToday ? 'text-green-600' : ''
                          }`}
                        >
                          {getRelativeDateLabel(order.appointmentDate)}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {order.appointmentTime}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 快速操作 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">快速操作</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Link href="/orders">
              <Button>
                <CalendarDays className="h-4 w-4 mr-2" />
                預約管理
              </Button>
            </Link>
            <Link href="/customers">
              <Button variant="outline">
                <Users className="h-4 w-4 mr-2" />
                客戶資料
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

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
