// Date and time utilities for BrainGrid Milk

export const getCurrentDate = (): string => {
  return new Date().toISOString().split('T')[0];
};

export const getCurrentDateTime = (): string => {
  return new Date().toISOString();
};

export const isMidnight = (): boolean => {
  const now = new Date();
  return now.getHours() === 0 && now.getMinutes() === 0;
};

export const getTimeUntilMidnight = (): number => {
  const now = new Date();
  const midnight = new Date();
  midnight.setHours(24, 0, 0, 0);
  return midnight.getTime() - now.getTime();
};

export const formatRelativeDate = (date: string): string => {
  const targetDate = new Date(date);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const targetDateString = targetDate.toDateString();
  const todayString = today.toDateString();
  const yesterdayString = yesterday.toDateString();
  const tomorrowString = tomorrow.toDateString();

  if (targetDateString === todayString) {
    return 'Today';
  } else if (targetDateString === yesterdayString) {
    return 'Yesterday';
  } else if (targetDateString === tomorrowString) {
    return 'Tomorrow';
  } else {
    return targetDate.toLocaleDateString('en-IN', { 
      day: 'numeric', 
      month: 'short', 
      year: targetDate.getFullYear() !== today.getFullYear() ? 'numeric' : undefined 
    });
  }
};

export const getDaysDifference = (date1: string, date2: string): number => {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const getWeekRange = (date: string): { start: string; end: string } => {
  const targetDate = new Date(date);
  const dayOfWeek = targetDate.getDay();
  const startDate = new Date(targetDate);
  startDate.setDate(targetDate.getDate() - dayOfWeek);
  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + 6);
  
  return {
    start: startDate.toISOString().split('T')[0],
    end: endDate.toISOString().split('T')[0]
  };
};

export const getMonthRange = (date: string): { start: string; end: string } => {
  const targetDate = new Date(date);
  const startDate = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);
  const endDate = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0);
  
  return {
    start: startDate.toISOString().split('T')[0],
    end: endDate.toISOString().split('T')[0]
  };
};

export const isOverdue = (dueDate: string): boolean => {
  const due = new Date(dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  return due < today;
};

export const isDueToday = (dueDate: string): boolean => {
  const due = new Date(dueDate);
  const today = new Date();
  return due.toDateString() === today.toDateString();
};

export const isDueTomorrow = (dueDate: string): boolean => {
  const due = new Date(dueDate);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return due.toDateString() === tomorrow.toDateString();
};