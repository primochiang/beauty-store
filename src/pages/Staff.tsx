import React, { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { type StoreStaff } from '@/types/store';
import { mockStaff } from '@/lib/mockStoreData';
import {
  Search,
  Users,
  UserPlus,
  Star,
  Phone,
  Mail,
  Calendar,
  Edit,
  LayoutGrid,
  List,
  UserCheck,
  UserX,
} from 'lucide-react';

type FilterType = 'all' | 'active' | 'inactive';
type ViewMode = 'card' | 'list';

export default function Staff() {
  const [staffList, setStaffList] = useState<StoreStaff[]>(mockStaff);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('card');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StoreStaff | null>(null);

  // 計算統計
  const stats = useMemo(() => {
    return {
      total: staffList.length,
      active: staffList.filter((s) => s.isActive).length,
      inactive: staffList.filter((s) => !s.isActive).length,
    };
  }, [staffList]);

  // 篩選服務人員
  const filteredStaff = useMemo(() => {
    let result = staffList;

    // 篩選狀態
    switch (filter) {
      case 'active':
        result = result.filter((s) => s.isActive);
        break;
      case 'inactive':
        result = result.filter((s) => !s.isActive);
        break;
    }

    // 搜尋
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(query) ||
          s.phone.includes(query) ||
          s.title.toLowerCase().includes(query) ||
          s.specialties.some((sp) => sp.toLowerCase().includes(query))
      );
    }

    // 排序：在職優先，然後按評分排序
    return result.sort((a, b) => {
      if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
      return b.rating - a.rating;
    });
  }, [staffList, filter, searchQuery]);

  // 處理在職狀態切換
  const handleToggleActive = (staff: StoreStaff, isActive: boolean) => {
    setStaffList((prev) =>
      prev.map((s) =>
        s.id === staff.id
          ? {
              ...s,
              isActive,
              updatedAt: new Date().toISOString(),
            }
          : s
      )
    );
  };

  // 處理新增服務人員
  const handleAddStaff = (newStaff: Partial<StoreStaff>) => {
    const staff: StoreStaff = {
      id: `staff_${Date.now()}`,
      name: newStaff.name || '',
      phone: newStaff.phone || '',
      email: newStaff.email,
      avatar: `https://i.pravatar.cc/150?u=${Date.now()}`,
      title: newStaff.title || '',
      specialties: newStaff.specialties || [],
      isActive: true,
      weeklyAvailability: {
        monday: ['10:00', '11:00', '14:00', '15:00', '16:00'],
        tuesday: ['10:00', '11:00', '14:00', '15:00', '16:00'],
        wednesday: ['10:00', '11:00', '14:00', '15:00', '16:00'],
        thursday: ['10:00', '11:00', '14:00', '15:00', '16:00'],
        friday: ['10:00', '11:00', '14:00', '15:00', '16:00'],
        saturday: [],
        sunday: [],
      },
      totalCustomers: 0,
      totalOrders: 0,
      completedOrders: 0,
      rating: 5.0,
      reviewCount: 0,
      joinDate: new Date().toISOString().split('T')[0],
      notes: newStaff.notes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setStaffList((prev) => [staff, ...prev]);
    setIsAddDialogOpen(false);
  };

  // 處理編輯服務人員
  const handleEditStaff = (updatedStaff: Partial<StoreStaff>) => {
    if (!editingStaff) return;
    setStaffList((prev) =>
      prev.map((s) =>
        s.id === editingStaff.id
          ? {
              ...s,
              ...updatedStaff,
              updatedAt: new Date().toISOString(),
            }
          : s
      )
    );
    setEditingStaff(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold">服務人員管理</h1>
          <p className="text-muted-foreground mt-1">
            管理店家的服務人員資料
          </p>
        </div>
        <div className="flex items-center gap-2">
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
          {/* 新增按鈕 */}
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <UserPlus className="h-4 w-4 mr-2" />
                新增人員
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <StaffForm
                title="新增服務人員"
                onSubmit={handleAddStaff}
                onCancel={() => setIsAddDialogOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* 統計卡片 */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard
          label="全部人員"
          value={stats.total}
          icon={Users}
          active={filter === 'all'}
          onClick={() => setFilter('all')}
        />
        <StatCard
          label="在職中"
          value={stats.active}
          icon={UserCheck}
          iconClassName="text-green-500"
          active={filter === 'active'}
          onClick={() => setFilter('active')}
        />
        <StatCard
          label="休假/離職"
          value={stats.inactive}
          icon={UserX}
          iconClassName="text-muted-foreground"
          active={filter === 'inactive'}
          onClick={() => setFilter('inactive')}
        />
      </div>

      {/* 搜尋和篩選 */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="搜尋姓名、電話、職稱或專長..."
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
            <SelectItem value="all">全部人員</SelectItem>
            <SelectItem value="active">在職中</SelectItem>
            <SelectItem value="inactive">休假/離職</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* 結果計數 */}
      <div className="flex items-center gap-2">
        <Badge variant="outline">
          共 {filteredStaff.length} 位服務人員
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

      {/* 服務人員列表 */}
      {filteredStaff.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p>找不到符合條件的服務人員</p>
        </div>
      ) : viewMode === 'list' ? (
        <StaffTableView
          staffList={filteredStaff}
          onEdit={setEditingStaff}
          onToggleActive={handleToggleActive}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredStaff.map((staff) => (
            <StaffCard
              key={staff.id}
              staff={staff}
              onEdit={setEditingStaff}
              onToggleActive={handleToggleActive}
            />
          ))}
        </div>
      )}

      {/* 編輯對話框 */}
      <Dialog open={!!editingStaff} onOpenChange={(open) => !open && setEditingStaff(null)}>
        <DialogContent className="sm:max-w-[500px]">
          {editingStaff && (
            <StaffForm
              title="編輯服務人員"
              initialData={editingStaff}
              onSubmit={handleEditStaff}
              onCancel={() => setEditingStaff(null)}
            />
          )}
        </DialogContent>
      </Dialog>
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

// 服務人員卡片元件
interface StaffCardProps {
  staff: StoreStaff;
  onEdit?: (staff: StoreStaff) => void;
  onToggleActive?: (staff: StoreStaff, isActive: boolean) => void;
}

function StaffCard({ staff, onEdit, onToggleActive }: StaffCardProps) {
  return (
    <div className={`p-4 rounded-lg border bg-card ${!staff.isActive && 'opacity-60'}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-12 w-12">
            <AvatarImage src={staff.avatar} />
            <AvatarFallback>{staff.name[0]}</AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
              <p className="font-medium">{staff.name}</p>
              {!staff.isActive && (
                <Badge variant="secondary" className="text-xs">
                  休假中
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{staff.title}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => onEdit?.(staff)}
        >
          <Edit className="h-4 w-4" />
        </Button>
      </div>

      {/* 專長 */}
      <div className="flex flex-wrap gap-1 mb-3">
        {staff.specialties.map((specialty) => (
          <Badge key={specialty} variant="outline" className="text-xs">
            {specialty}
          </Badge>
        ))}
      </div>

      {/* 聯絡資訊 */}
      <div className="space-y-1 text-sm text-muted-foreground mb-3">
        <div className="flex items-center gap-2">
          <Phone className="h-3 w-3" />
          <span>{staff.phone}</span>
        </div>
        {staff.email && (
          <div className="flex items-center gap-2">
            <Mail className="h-3 w-3" />
            <span className="truncate">{staff.email}</span>
          </div>
        )}
      </div>

      {/* 統計 */}
      <div className="grid grid-cols-3 gap-2 py-3 border-t border-b mb-3">
        <div className="text-center">
          <p className="text-lg font-semibold">{staff.totalCustomers}</p>
          <p className="text-xs text-muted-foreground">客戶數</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-semibold">{staff.completedOrders}</p>
          <p className="text-xs text-muted-foreground">完成訂單</p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1">
            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
            <p className="text-lg font-semibold">{staff.rating}</p>
          </div>
          <p className="text-xs text-muted-foreground">{staff.reviewCount} 則評價</p>
        </div>
      </div>

      {/* 在職狀態 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-3 w-3" />
          <span>入職：{staff.joinDate}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">在職</span>
          <Switch
            checked={staff.isActive}
            onCheckedChange={(checked) => onToggleActive?.(staff, checked)}
          />
        </div>
      </div>
    </div>
  );
}

// 服務人員表格檢視元件
interface StaffTableViewProps {
  staffList: StoreStaff[];
  onEdit?: (staff: StoreStaff) => void;
  onToggleActive?: (staff: StoreStaff, isActive: boolean) => void;
}

function StaffTableView({ staffList, onEdit, onToggleActive }: StaffTableViewProps) {
  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>服務人員</TableHead>
            <TableHead>聯絡方式</TableHead>
            <TableHead>專長</TableHead>
            <TableHead>服務統計</TableHead>
            <TableHead>評分</TableHead>
            <TableHead>在職</TableHead>
            <TableHead className="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {staffList.map((staff) => (
            <TableRow key={staff.id} className={!staff.isActive ? 'opacity-60' : ''}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={staff.avatar} />
                    <AvatarFallback>{staff.name[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{staff.name}</p>
                      {!staff.isActive && (
                        <Badge variant="secondary" className="text-xs">
                          休假中
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{staff.title}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div>
                  <p className="text-sm">{staff.phone}</p>
                  {staff.email && (
                    <p className="text-xs text-muted-foreground truncate max-w-[150px]">
                      {staff.email}
                    </p>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1 max-w-[200px]">
                  {staff.specialties.slice(0, 2).map((specialty) => (
                    <Badge key={specialty} variant="outline" className="text-xs">
                      {specialty}
                    </Badge>
                  ))}
                  {staff.specialties.length > 2 && (
                    <Badge variant="outline" className="text-xs">
                      +{staff.specialties.length - 2}
                    </Badge>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <div className="text-sm">
                  <p>客戶：{staff.totalCustomers}</p>
                  <p className="text-muted-foreground">
                    完成：{staff.completedOrders} 單
                  </p>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                  <span className="font-medium">{staff.rating}</span>
                  <span className="text-xs text-muted-foreground">
                    ({staff.reviewCount})
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <Switch
                  checked={staff.isActive}
                  onCheckedChange={(checked) => onToggleActive?.(staff, checked)}
                />
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => onEdit?.(staff)}
                >
                  <Edit className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

// 服務人員表單元件
interface StaffFormProps {
  title: string;
  initialData?: StoreStaff;
  onSubmit: (data: Partial<StoreStaff>) => void;
  onCancel: () => void;
}

function StaffForm({ title, initialData, onSubmit, onCancel }: StaffFormProps) {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    phone: initialData?.phone || '',
    email: initialData?.email || '',
    title: initialData?.title || '',
    specialties: initialData?.specialties.join(', ') || '',
    notes: initialData?.notes || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name: formData.name,
      phone: formData.phone,
      email: formData.email || undefined,
      title: formData.title,
      specialties: formData.specialties.split(',').map((s) => s.trim()).filter(Boolean),
      notes: formData.notes || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>
          填寫服務人員資料
        </DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 py-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">姓名 *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="title">職稱 *</Label>
            <Input
              id="title"
              placeholder="如：美甲師、美容師"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="phone">電話 *</Label>
            <Input
              id="phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">電子郵件</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="specialties">專長服務</Label>
          <Input
            id="specialties"
            placeholder="用逗號分隔，如：經典美甲, 光療指甲, 手部護理"
            value={formData.specialties}
            onChange={(e) => setFormData({ ...formData, specialties: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="notes">備註</Label>
          <Textarea
            id="notes"
            placeholder="其他備註資訊..."
            value={formData.notes}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData({ ...formData, notes: e.target.value })}
          />
        </div>
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          取消
        </Button>
        <Button type="submit">
          {initialData ? '儲存變更' : '新增人員'}
        </Button>
      </DialogFooter>
    </form>
  );
}
