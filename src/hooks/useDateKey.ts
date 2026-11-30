import { useEffect, useState } from 'react';
import { dateKeyOf, todayLocal } from '@/domain/date';

/** 页面长期停留或从后台返回时都要重新对齐本地日期，避免跨午夜仍显示昨天的内容。 */
export function useDateKey(): string {
  const [dateKey, setDateKey] = useState(() => dateKeyOf(todayLocal()));

  useEffect(() => {
    const sync = () => {
      setDateKey(dateKeyOf(todayLocal()));
    };
    const timer = window.setInterval(sync, 30000);
    const onVisibilityChange = () => {
      if (!document.hidden) {
        sync();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  return dateKey;
}
