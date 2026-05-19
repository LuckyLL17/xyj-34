import {
  formatTime,
  formatDate,
  formatDateTime,
  formatRelativeTime,
  formatDuration
} from '../dateFormatter';

describe('dateFormatter', () => {
  describe('formatTime', () => {
    it('should format time as HH:mm', () => {
      const date = new Date('2024-01-15T14:30:00');
      const result = formatTime(date);
      expect(result).toBe('14:30');
    });

    it('should pad single digit hours', () => {
      const date = new Date('2024-01-15T09:05:00');
      const result = formatTime(date);
      expect(result).toBe('09:05');
    });

    it('should handle midnight', () => {
      const date = new Date('2024-01-15T00:00:00');
      const result = formatTime(date);
      expect(result).toBe('00:00');
    });
  });

  describe('formatDate', () => {
    it('should format date as YYYY/MM/DD', () => {
      const date = new Date('2024-01-15T00:00:00');
      const result = formatDate(date);
      expect(result).toBe('2024/01/15');
    });

    it('should pad single digit months', () => {
      const date = new Date('2024-03-05T00:00:00');
      const result = formatDate(date);
      expect(result).toBe('2024/03/05');
    });
  });

  describe('formatDateTime', () => {
    it('should format date and time', () => {
      const date = new Date('2024-01-15T14:30:00');
      const result = formatDateTime(date);
      expect(result).toBe('2024/01/15 14:30');
    });
  });

  describe('formatRelativeTime', () => {
    it('should return "刚刚" for times less than 60 seconds', () => {
      const now = new Date();
      const date = new Date(now.getTime() - 30 * 1000);
      const result = formatRelativeTime(date);
      expect(result).toBe('刚刚');
    });

    it('should return minutes for times less than 60 minutes', () => {
      const now = new Date();
      const date = new Date(now.getTime() - 30 * 60 * 1000);
      const result = formatRelativeTime(date);
      expect(result).toBe('30分钟前');
    });

    it('should return hours for times less than 24 hours', () => {
      const now = new Date();
      const date = new Date(now.getTime() - 5 * 60 * 60 * 1000);
      const result = formatRelativeTime(date);
      expect(result).toBe('5小时前');
    });

    it('should return days for times less than 7 days', () => {
      const now = new Date();
      const date = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
      const result = formatRelativeTime(date);
      expect(result).toBe('3天前');
    });

    it('should return formatted date for times 7 days or more', () => {
      const now = new Date();
      const date = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000);
      const result = formatRelativeTime(date);
      expect(result).toBe(formatDate(date));
    });
  });

  describe('formatDuration', () => {
    it('should return seconds for durations less than a minute', () => {
      const start = new Date('2024-01-15T00:00:00');
      const end = new Date(start.getTime() + 30 * 1000);
      const result = formatDuration(start, end);
      expect(result).toBe('30秒');
    });

    it('should return minutes for durations less than an hour', () => {
      const start = new Date('2024-01-15T00:00:00');
      const end = new Date(start.getTime() + 45 * 60 * 1000);
      const result = formatDuration(start, end);
      expect(result).toBe('45分钟');
    });

    it('should return hours and minutes for durations of an hour or more', () => {
      const start = new Date('2024-01-15T00:00:00');
      const end = new Date(start.getTime() + 2 * 60 * 60 * 1000 + 30 * 60 * 1000);
      const result = formatDuration(start, end);
      expect(result).toBe('2小时30分钟');
    });

    it('should return 0 seconds for zero duration', () => {
      const start = new Date('2024-01-15T00:00:00');
      const result = formatDuration(start, start);
      expect(result).toBe('0秒');
    });
  });
});
