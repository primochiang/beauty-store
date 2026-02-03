import { Link, useLocation } from 'wouter';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  CalendarDays,
  CalendarRange,
  Users,
  UserCog,
  Menu,
  Bell,
  LogOut,
  Store,
  CheckCircle2,
  Clock,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { mockStoreInfo } from '@/lib/mockStoreData';
import { useState } from 'react';

const navItems = [
  { name: '總覽', href: '/', icon: LayoutDashboard },
  { name: '預約管理', href: '/orders', icon: CalendarDays },
  { name: '行事曆', href: '/calendar', icon: CalendarRange },
  { name: '客戶資料', href: '/customers', icon: Users },
  { name: '服務人員', href: '/staff', icon: UserCog },
];

// Mock notifications data
const mockNotifications = [
  {
    id: 1,
    type: 'new_order',
    title: '新預約訂單',
    message: '王小美 預約了「玻尿酸填充」',
    time: '5 分鐘前',
    read: false,
  },
  {
    id: 2,
    type: 'confirmed',
    title: '訂單已確認',
    message: '李大明的「肉毒桿菌」預約已確認',
    time: '30 分鐘前',
    read: false,
  },
  {
    id: 3,
    type: 'new_customer',
    title: '新客戶註冊',
    message: '張美麗 成為您的新客戶',
    time: '1 小時前',
    read: false,
  },
  {
    id: 4,
    type: 'cancelled',
    title: '訂單已取消',
    message: '陳先生取消了「皮秒雷射」預約',
    time: '2 小時前',
    read: true,
  },
  {
    id: 5,
    type: 'new_order',
    title: '新預約訂單',
    message: '林小姐 預約了「電波拉皮」',
    time: '3 小時前',
    read: true,
  },
];

const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'new_order':
      return <Clock className="h-4 w-4 text-blue-500" />;
    case 'confirmed':
      return <CheckCircle2 className="h-4 w-4 text-green-500" />;
    case 'new_customer':
      return <UserPlus className="h-4 w-4 text-purple-500" />;
    case 'cancelled':
      return <XCircle className="h-4 w-4 text-red-500" />;
    default:
      return <Bell className="h-4 w-4 text-muted-foreground" />;
  }
};

export default function StoreNavbar() {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Mock: 待確認訂單數量
  const pendingCount = 3;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="container flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link href="/">
          <a className="flex items-center gap-2">
            <Store className="h-6 w-6 text-primary" />
            <span className="font-serif text-lg font-bold hidden sm:inline">
              {mockStoreInfo.name}
            </span>
            <span className="font-serif text-lg font-bold sm:hidden">
              店家後台
            </span>
          </a>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive =
              item.href === '/'
                ? location === '/'
                : location.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href}>
                <a
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.name}
                  {item.name === '預約管理' && pendingCount > 0 && (
                    <Badge
                      variant="destructive"
                      className="ml-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
                    >
                      {pendingCount}
                    </Badge>
                  )}
                </a>
              </Link>
            );
          })}
        </nav>

        {/* Right Side */}
        <div className="flex items-center gap-2">
          {/* Notifications */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                {pendingCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-[10px] text-destructive-foreground flex items-center justify-center">
                    {pendingCount}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <div className="flex items-center justify-between px-3 py-2">
                <span className="font-semibold">通知</span>
                <Button variant="ghost" size="sm" className="h-auto p-0 text-xs text-muted-foreground hover:text-foreground">
                  全部標為已讀
                </Button>
              </div>
              <DropdownMenuSeparator />
              <div className="max-h-80 overflow-y-auto">
                {mockNotifications.map((notification) => (
                  <DropdownMenuItem
                    key={notification.id}
                    className={cn(
                      'flex items-start gap-3 p-3 cursor-pointer',
                      !notification.read && 'bg-muted/50'
                    )}
                  >
                    <div className="flex-shrink-0 mt-0.5">
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={cn(
                          'text-sm',
                          !notification.read && 'font-medium'
                        )}>
                          {notification.title}
                        </span>
                        {!notification.read && (
                          <span className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">
                        {notification.message}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {notification.time}
                      </p>
                    </div>
                  </DropdownMenuItem>
                ))}
              </div>
              <DropdownMenuSeparator />
              <div className="p-2">
                <Button variant="ghost" className="w-full text-sm" size="sm">
                  查看所有通知
                </Button>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="gap-2 px-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={mockStoreInfo.logo} />
                  <AvatarFallback>{mockStoreInfo.ownerName[0]}</AvatarFallback>
                </Avatar>
                <span className="hidden sm:inline text-sm font-medium">
                  {mockStoreInfo.ownerName}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <div className="px-2 py-1.5">
                <p className="text-sm font-medium">{mockStoreInfo.name}</p>
                <p className="text-xs text-muted-foreground">
                  {mockStoreInfo.email}
                </p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive cursor-pointer">
                <LogOut className="mr-2 h-4 w-4" />
                登出
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <nav className="md:hidden border-t bg-card p-2">
          {navItems.map((item) => {
            const isActive =
              item.href === '/'
                ? location === '/'
                : location.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href}>
                <a
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <item.icon className="h-5 w-5" />
                  {item.name}
                  {item.name === '預約管理' && pendingCount > 0 && (
                    <Badge variant="destructive" className="ml-auto">
                      {pendingCount}
                    </Badge>
                  )}
                </a>
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
