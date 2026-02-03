import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import CustomerCard from '@/components/store/CustomerCard';
import { type StoreCustomer } from '@/types/store';
import { mockCustomers, getStaffById, getActiveStaff } from '@/lib/mockStoreData';
import { formatCurrency } from '@/lib/refundUtils';
import {
  Search,
  Star,
  Users,
  AlertTriangle,
  LayoutGrid,
  List,
  Eye,
  UserCog,
} from 'lucide-react';

type FilterType = 'all' | 'vip' | 'warning' | 'new';
type ViewMode = 'card' | 'list';

export default function Customers() {
  const [customers, setCustomers] = useState<StoreCustomer[]>(mockCustomers);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('card');

  // 計算統計
  const stats = useMemo(() => {
    return {
      total: customers.length,
      vip: customers.filter((c) => c.isVIP).length,
      warning: customers.filter((c) => c.noShowCount > 0 || c.cancelledOrders > 2)
        .length,
      new: customers.filter((c) => c.totalOrders <= 2).length,
    };
  }, [customers]);

  // 篩選客戶
  const filteredCustomers = useMemo(() => {
    let result = customers;

    // 篩選類型
    switch (filter) {
      case 'vip':
        result = result.filter((c) => c.isVIP);
        break;
      case 'warning':
        result = result.filter(
          (c) => c.noShowCount > 0 || c.cancelledOrders > 2
        );
        break;
      case 'new':
        result = result.filter((c) => c.totalOrders <= 2);
        break;
    }

    // 搜尋
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.phone.includes(query) ||
          (c.email && c.email.toLowerCase().includes(query)) ||
          c.tags.some((t) => t.toLowerCase().includes(query))
      );
    }

    // 排序：VIP 優先，然後按消費金額排序
    return result.sort((a, b) => {
      if (a.isVIP !== b.isVIP) return a.isVIP ? -1 : 1;
      return b.totalSpent - a.totalSpent;
    });
  }, [customers, filter, searchQuery]);

  // 處理 VIP 切換
  const handleToggleVIP = (customer: StoreCustomer, isVIP: boolean) => {
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customer.id
          ? {
              ...c,
              isVIP,
              tags: isVIP
                ? [...c.tags.filter((t) => t !== 'VIP'), 'VIP']
                : c.tags.filter((t) => t !== 'VIP'),
              updatedAt: new Date().toISOString(),
            }
          : c
      )
    );
  };

  // 處理查看客戶詳情
  const handleViewCustomer = (customer: StoreCustomer) => {
    // 可以在這裡打開詳情對話框或導航到客戶詳情頁
    console.log('View customer:', customer);
  };

  // 處理指派服務人員
  const handleAssignStaff = (customer: StoreCustomer, staffId: string | undefined) => {
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customer.id
          ? {
              ...c,
              assignedStaffId: staffId,
              updatedAt: new Date().toISOString(),
            }
          : c
      )
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold">客戶資料</h1>
          <p className="text-muted-foreground mt-1">
            管理店家的所有客戶資料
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

      {/* 統計卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="總客戶數"
          value={stats.total}
          icon={Users}
          active={filter === 'all'}
          onClick={() => setFilter('all')}
        />
        <StatCard
          label="VIP 客戶"
          value={stats.vip}
          icon={Star}
          iconClassName="text-primary"
          active={filter === 'vip'}
          onClick={() => setFilter('vip')}
        />
        <StatCard
          label="需注意"
          value={stats.warning}
          icon={AlertTriangle}
          iconClassName="text-orange-500"
          active={filter === 'warning'}
          onClick={() => setFilter('warning')}
        />
        <StatCard
          label="新客戶"
          value={stats.new}
          icon={Users}
          iconClassName="text-blue-500"
          active={filter === 'new'}
          onClick={() => setFilter('new')}
        />
      </div>

      {/* 搜尋和篩選 */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="搜尋客戶姓名、電話、信箱或標籤..."
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Select
          value={filter}
          onValueChange={(v) => setFilter(v as FilterType)}
        >
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="篩選" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部客戶</SelectItem>
            <SelectItem value="vip">VIP 客戶</SelectItem>
            <SelectItem value="warning">需注意</SelectItem>
            <SelectItem value="new">新客戶</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* 結果計數 */}
      <div className="flex items-center gap-2">
        <Badge variant="outline">
          共 {filteredCustomers.length} 位客戶
        </Badge>
        {filter !== 'all' && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setFilter('all')}
            className="h-6 text-xs"
          >
            清除篩選
          </Button>
        )}
      </div>

      {/* 客戶列表 */}
      {filteredCustomers.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p>找不到符合條件的客戶</p>
        </div>
      ) : viewMode === 'list' ? (
        <CustomerTableView
          customers={filteredCustomers}
          onView={handleViewCustomer}
          onToggleVIP={handleToggleVIP}
          onAssignStaff={handleAssignStaff}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredCustomers.map((customer) => (
            <CustomerCard
              key={customer.id}
              customer={customer}
              onView={handleViewCustomer}
              onToggleVIP={handleToggleVIP}
              onAssignStaff={handleAssignStaff}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// 統計卡片元件
interface StatCardProps {
  label: string;
  value: number;
  icon: React.ElementType;
  iconClassName?: string;
  active?: boolean;
  onClick?: () => void;
}

function StatCard({
  label,
  value,
  icon: Icon,
  iconClassName,
  active,
  onClick,
}: StatCardProps) {
  return (
    <button
      onClick={onClick}
      className={`p-4 rounded-lg border text-left transition-colors ${
        active
          ? 'border-primary bg-primary/5'
          : 'border-border bg-card hover:bg-muted/50'
      }`}
    >
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`h-4 w-4 ${iconClassName || 'text-muted-foreground'}`} />
        <span className="text-sm text-muted-foreground">{label}</span>
      </div>
      <p className="text-2xl font-bold">{value}</p>
    </button>
  );
}

// 客戶表格檢視元件
interface CustomerTableViewProps {
  customers: StoreCustomer[];
  onView?: (customer: StoreCustomer) => void;
  onToggleVIP?: (customer: StoreCustomer, isVIP: boolean) => void;
  onAssignStaff?: (customer: StoreCustomer, staffId: string | undefined) => void;
}

function CustomerTableView({
  customers,
  onView,
  onToggleVIP,
  onAssignStaff,
}: CustomerTableViewProps) {
  const activeStaff = getActiveStaff();

  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>客戶</TableHead>
            <TableHead>聯絡方式</TableHead>
            <TableHead>訂單統計</TableHead>
            <TableHead>累計消費</TableHead>
            <TableHead>指派人員</TableHead>
            <TableHead>VIP</TableHead>
            <TableHead className="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {customers.map((customer) => {
            const hasWarning =
              customer.noShowCount > 0 || customer.cancelledOrders > 2;
            const assignedStaff = customer.assignedStaffId ? getStaffById(customer.assignedStaffId) : null;
            return (
              <TableRow key={customer.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={customer.avatar} />
                      <AvatarFallback>{customer.name[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{customer.name}</p>
                        {customer.isVIP && (
                          <Badge className="bg-primary text-primary-foreground text-xs">
                            VIP
                          </Badge>
                        )}
                        {hasWarning && (
                          <Badge
                            variant="outline"
                            className="text-orange-600 border-orange-300 text-xs"
                          >
                            需注意
                          </Badge>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {customer.tags.slice(0, 2).map((tag) => (
                          <Badge
                            key={tag}
                            variant="secondary"
                            className="text-xs"
                          >
                            {tag}
                          </Badge>
                        ))}
                        {customer.tags.length > 2 && (
                          <Badge variant="secondary" className="text-xs">
                            +{customer.tags.length - 2}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <p className="text-sm">{customer.phone}</p>
                    {customer.email && (
                      <p className="text-xs text-muted-foreground truncate max-w-[150px]">
                        {customer.email}
                      </p>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-sm">
                    <p>
                      總預約：{customer.totalOrders} · 完成：
                      <span className="text-green-600">
                        {customer.completedOrders}
                      </span>
                    </p>
                    {customer.noShowCount > 0 && (
                      <p className="text-destructive">
                        爽約：{customer.noShowCount}
                      </p>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <p className="font-semibold text-primary">
                    {formatCurrency(customer.totalSpent)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    平均 {formatCurrency(customer.averageSpent)}
                  </p>
                </TableCell>
                <TableCell>
                  <Select
                    value={customer.assignedStaffId || 'none'}
                    onValueChange={(value) => onAssignStaff?.(customer, value === 'none' ? undefined : value)}
                  >
                    <SelectTrigger className="w-[130px] h-8 text-sm">
                      <SelectValue>
                        {assignedStaff ? (
                          <div className="flex items-center gap-1">
                            <UserCog className="h-3 w-3" />
                            {assignedStaff.name}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">未指派</span>
                        )}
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
                </TableCell>
                <TableCell>
                  <Switch
                    checked={customer.isVIP}
                    onCheckedChange={(checked) =>
                      onToggleVIP?.(customer, checked)
                    }
                  />
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => onView?.(customer)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
