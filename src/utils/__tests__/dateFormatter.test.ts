import {
  formatTime,
  formatDate,
  formatDateTime,
  formatRelativeTime,
  formatDuration,
} from '../dateFormatter';

describe('dateFormatter', () => {
  describe('formatTime', () => {
    it('should format time correctly', () => {
      const date = new Date('2024-01-15T14:30:00');
      const result = formatTime(date);
      expect(result).toMatch(/\d{2}:\d{2}/);
    });
  });

  describe('formatDate', () => {
    it('should format date correctly', () => {
      const date = new Date('2024-01-15T14:30:00');
      const result = formatDate(date);
      expect(result).toContain('2024');
      expect(result).toContain('01');
      expect(result).toContain('15');
    });
  });

  describe('formatDateTime', () => {
    it('should format date and time correctly', () => {
      const date = new Date('2024-01-15T14:30:00');
      const result = formatDateTime(date);
      expect(result).toContain('2024');
      expect(result).toMatch(/\d{2}:\d{2}/);
    });
  });

  describe('formatRelativeTime', () => {
    const mockNow = new Date('2024-01-15T12:00:00');
    const OriginalDate = global.Date;

    beforeEach(() => {
      jest.useFakeTimers();
      jest.setSystemTime(mockNow);
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should return "刚刚" for less than 60 seconds', () => {
      const date = new Date('2024-01-15T11:59:30');
      const result = formatRelativeTime(date);
      expect(result).toBe('刚刚');
    });

    it('should return minutes ago for less than 60 minutes', () => {
      const date = new Date('2024-01-15T11:30:00');
      const result = formatRelativeTime(date);
      expect(result).toBe('30分钟前');
    });

    it('should return hours ago for less than 24 hours', () => {
      const date = new Date('2024-01-15T08:00:00');
      const result = formatRelativeTime(date);
      expect(result).toBe('4小时前');
    });

    it('should return days ago for less than 7 days', () => {
      const date = new Date('2024-01-12T12:00:00');
      const result = formatRelativeTime(date);
      expect(result).toBe('3天前');
    });

    it('should return formatted date for 7 days or more', () => {
      const date = new Date('2024-01-01T12:00:00');
      const result = formatRelativeTime(date);
      expect(result).not.toContain('刚刚');
      expect(result).not.toContain('分钟');
      expect(result).not.toContain('小时');
      expect(result).not.toContain('天前');
    });
  });

  describe('formatDuration', () => {
    it('should format duration in seconds', () => {
      const start = new Date('2024-01-15T12:00:00');
      const end = new Date('2024-01-15T12:00:30');
      const result = formatDuration(start, end);
      expect(result).toBe('30秒');
    });

    it('should format duration in minutes', () => {
      const start = new Date('2024-01-15T12:00:00');
      const end = new Date('2024-01-15T12:15:00');
      const result = formatDuration(start, end);
      expect(result).toBe('15分钟');
    });

    it('should format duration in hours and minutes', () => {
      const start = new Date('2024-01-15T12:00:00');
      const end = new Date('2024-01-15T14:15:00');
      const result = formatDuration(start, end);
      expect(result).toBe('2小时15分钟');
    });

    it('should handle zero duration', () => {
      const date = new Date('2024-01-15T12:00:00');
      const result = formatDuration(date, date);
      expect(result).toBe('0秒');
    });
  });
});
