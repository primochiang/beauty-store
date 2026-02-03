// 訂單狀態
export enum OrderStatus {
  PENDING_CONFIRMATION = 'pending_confirmation', // 待確認
  UPCOMING = 'upcoming', // 即將到來
  COMPLETED = 'completed', // 已完成
  CANCELLED_BY_CUSTOMER = 'cancelled_by_customer', // 顧客取消
  CANCELLED_BY_STORE = 'cancelled_by_store', // 店家取消
  NO_SHOW = 'no_show', // 爽約
}

// 付款狀態
export enum PaymentStatus {
  UNPAID = 'unpaid', // 未付款
  DEPOSIT_PAID = 'deposit_paid', // 已付訂金
  FULLY_PAID = 'fully_paid', // 已全額付款
  PARTIAL_REFUND = 'partial_refund', // 部分退款
  FULL_REFUND = 'full_refund', // 全額退款
}

// 退款方式
export enum RefundMethod {
  CREDIT_CARD = 'credit_card', // 信用卡刷退
  BANK_TRANSFER = 'bank_transfer', // 匯款
  NO_REFUND = 'no_refund', // 不退
}

// 店家訂單介面
export interface StoreOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  staffId?: string; // 指派的服務人員
  staffName?: string; // 服務人員姓名
  serviceId: string;
  serviceName: string;
  serviceCategory: string;
  appointmentDate: string; // YYYY-MM-DD
  appointmentTime: string; // HH:mm
  duration: number; // 分鐘
  originalPrice: number;
  depositAmount: number;
  remainingAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  refundAmount?: number;
  refundMethod?: RefundMethod;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  confirmedAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
}

// 店家客戶介面
export interface StoreCustomer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  avatar?: string;
  isVIP: boolean;
  totalOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  noShowCount: number;
  totalSpent: number;
  averageSpent: number;
  firstVisitDate: string;
  lastVisitDate: string;
  tags: string[];
  notes?: string;
  assignedStaffId?: string; // 指派的服務人員
  createdAt: string;
  updatedAt: string;
}

// 服務人員介面
export interface StoreStaff {
  id: string;
  name: string;
  phone: string;
  email?: string;
  avatar?: string;
  title: string; // 職稱，如「美甲師」、「美容師」
  specialties: string[]; // 專長服務
  isActive: boolean; // 是否在職
  weeklyAvailability: {
    [key: string]: string[]; // 每週可用時段，如 { monday: ['10:00', '11:00', ...] }
  };
  totalCustomers: number; // 服務客戶數
  totalOrders: number; // 總訂單數
  completedOrders: number; // 完成訂單數
  rating: number; // 評分 (1-5)
  reviewCount: number; // 評價數量
  joinDate: string; // 入職日期
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// 店家資訊
export interface StoreInfo {
  id: string;
  name: string;
  logo?: string;
  address: string;
  phone: string;
  email: string;
  ownerName: string;
}

// 統計資料
export interface StoreDashboardStats {
  todayOrders: number;
  todayRevenue: number;
  pendingConfirmation: number;
  upcomingToday: number;
  completedToday: number;
  weeklyOrders: number;
  weeklyRevenue: number;
  monthlyOrders: number;
  monthlyRevenue: number;
  totalCustomers: number;
  vipCustomers: number;
}

// Tab 篩選類型
export type OrderTabType = 'pending' | 'upcoming' | 'completed' | 'cancelled';

// 排序選項
export type SortOption = 'date_asc' | 'date_desc' | 'amount_asc' | 'amount_desc' | 'name_asc' | 'name_desc';
