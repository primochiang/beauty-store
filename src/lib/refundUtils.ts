import { RefundMethod } from '@/types/store';
import { differenceInDays, parseISO, startOfDay } from 'date-fns';

export interface RefundCalculation {
  refundPercentage: number;
  refundAmount: number;
  refundMethod: RefundMethod;
  description: string;
}

/**
 * 計算退款金額和方式
 * 退款規則：
 * - 服務當天取消：0% 退款（不退）
 * - 前一天取消：50% 退款（匯款）
 * - 前兩天（含）以上取消：100% 退款（信用卡刷退）
 *
 * 金額不為整數時自動進位 (Math.ceil)
 */
export function calculateRefund(
  depositAmount: number,
  appointmentDate: string,
  cancellationDate: Date = new Date()
): RefundCalculation {
  const appointmentDay = startOfDay(parseISO(appointmentDate));
  const cancellationDay = startOfDay(cancellationDate);

  // 計算距離預約日的天數
  const daysUntilAppointment = differenceInDays(appointmentDay, cancellationDay);

  // 服務當天或已過期
  if (daysUntilAppointment <= 0) {
    return {
      refundPercentage: 0,
      refundAmount: 0,
      refundMethod: RefundMethod.NO_REFUND,
      description: '服務當天取消，訂金不予退還',
    };
  }

  // 前一天取消
  if (daysUntilAppointment === 1) {
    const refundAmount = Math.ceil(depositAmount * 0.5);
    return {
      refundPercentage: 50,
      refundAmount,
      refundMethod: RefundMethod.BANK_TRANSFER,
      description: '前一天取消，退還 50% 訂金，以匯款方式退還',
    };
  }

  // 前兩天（含）以上取消
  return {
    refundPercentage: 100,
    refundAmount: depositAmount,
    refundMethod: RefundMethod.CREDIT_CARD,
    description: '提前兩天以上取消，全額退還訂金，以信用卡刷退方式退還',
  };
}

/**
 * 取得退款方式的中文名稱
 */
export function getRefundMethodLabel(method: RefundMethod): string {
  switch (method) {
    case RefundMethod.CREDIT_CARD:
      return '信用卡刷退';
    case RefundMethod.BANK_TRANSFER:
      return '匯款';
    case RefundMethod.NO_REFUND:
      return '不退款';
    default:
      return '未知';
  }
}

/**
 * 格式化金額顯示
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('zh-TW', {
    style: 'currency',
    currency: 'TWD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * 格式化日期顯示
 */
export function formatDate(dateString: string): string {
  const date = parseISO(dateString);
  return new Intl.DateTimeFormat('zh-TW', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

/**
 * 格式化日期時間顯示
 */
export function formatDateTime(dateString: string): string {
  const date = parseISO(dateString);
  return new Intl.DateTimeFormat('zh-TW', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/**
 * 格式化簡短日期顯示 (MM/DD)
 */
export function formatShortDate(dateString: string): string {
  const date = parseISO(dateString);
  return new Intl.DateTimeFormat('zh-TW', {
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/**
 * 判斷日期是否為今天
 */
export function isToday(dateString: string): boolean {
  const date = startOfDay(parseISO(dateString));
  const today = startOfDay(new Date());
  return date.getTime() === today.getTime();
}

/**
 * 判斷日期是否為明天
 */
export function isTomorrow(dateString: string): boolean {
  const date = startOfDay(parseISO(dateString));
  const tomorrow = startOfDay(new Date());
  tomorrow.setDate(tomorrow.getDate() + 1);
  return date.getTime() === tomorrow.getTime();
}

/**
 * 取得相對日期描述
 */
export function getRelativeDateLabel(dateString: string): string {
  if (isToday(dateString)) {
    return '今天';
  }
  if (isTomorrow(dateString)) {
    return '明天';
  }
  return formatShortDate(dateString);
}
