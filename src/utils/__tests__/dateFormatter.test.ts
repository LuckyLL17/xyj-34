import { formatTime, formatDate, formatDateTime, formatRelativeTime, formatDuration } from '../dateFormatter';

describe('formatTime', () => {
  it('should format a date to time string', () => {
    const date = new Date(2024, 0, 15, 14, 30);
    const result = formatTime(date);
    expect(result).toMatch(/14.*30/);
  });

  it('should format midnight correctly', () => {
    const date = new Date(2024, 0, 15, 0, 0);
    const result = formatTime(date);
    expect(result).toMatch(/00.*00/);
  });

  it('should format end of day correctly', () => {
    const date = new Date(2024, 0, 15, 23, 59);
    const result = formatTime(date);
    expect(result).toMatch(/23.*59/);
  });
});

describe('formatDate', () => {
  it('should format a date to date string', () => {
    const date = new Date(2024, 0, 15);
    const result = formatDate(date);
    expect(result).toContain('2024');
    expect(result).toContain('01');
    expect(result).toContain('15');
  });
});

describe('formatDateTime', () => {
  it('should format a date to datetime string', () => {
    const date = new Date(2024, 0, 15, 14, 30);
    const result = formatDateTime(date);
    expect(result).toContain('2024');
    expect(result).toMatch(/14.*30/);
  });
});

describe('formatRelativeTime', () => {
  it('should return "刚刚" for times less than 60 seconds ago', () => {
    const now = new Date();
    const date = new Date(now.getTime() - 30000);
    expect(formatRelativeTime(date)).toBe('刚刚');
  });

  it('should return minutes ago for times less than 60 minutes ago', () => {
    const now = new Date();
    const date = new Date(now.getTime() - 5 * 60 * 1000);
    expect(formatRelativeTime(date)).toBe('5分钟前');
  });

  it('should return hours ago for times less than 24 hours ago', () => {
    const now = new Date();
    const date = new Date(now.getTime() - 3 * 60 * 60 * 1000);
    expect(formatRelativeTime(date)).toBe('3小时前');
  });

  it('should return days ago for times less than 7 days ago', () => {
    const now = new Date();
    const date = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
    expect(formatRelativeTime(date)).toBe('3天前');
  });

  it('should return formatted date for times more than 7 days ago', () => {
    const now = new Date();
    const date = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000);
    const result = formatRelativeTime(date);
    expect(result).not.toContain('天前');
    expect(result).not.toContain('小时前');
    expect(result).not.toContain('分钟前');
    expect(result).not.toBe('刚刚');
  });

  it('should return "刚刚" for exactly 0 seconds ago', () => {
    const now = new Date();
    expect(formatRelativeTime(now)).toBe('刚刚');
  });

  it('should return "1分钟前" for exactly 60 seconds ago', () => {
    const now = new Date();
    const date = new Date(now.getTime() - 60 * 1000);
    expect(formatRelativeTime(date)).toBe('1分钟前');
  });
});

describe('formatDuration', () => {
  it('should format seconds only for duration less than 1 minute', () => {
    const start = new Date(2024, 0, 15, 10, 0, 0);
    const end = new Date(2024, 0, 15, 10, 0, 30);
    expect(formatDuration(start, end)).toBe('30秒');
  });

  it('should format minutes only for duration less than 1 hour', () => {
    const start = new Date(2024, 0, 15, 10, 0, 0);
    const end = new Date(2024, 0, 15, 10, 5, 0);
    expect(formatDuration(start, end)).toBe('5分钟');
  });

  it('should format hours and minutes for duration more than 1 hour', () => {
    const start = new Date(2024, 0, 15, 10, 0, 0);
    const end = new Date(2024, 0, 15, 11, 30, 0);
    expect(formatDuration(start, end)).toBe('1小时30分钟');
  });

  it('should format 0 seconds for identical start and end', () => {
    const date = new Date(2024, 0, 15, 10, 0, 0);
    expect(formatDuration(date, date)).toBe('0秒');
  });
});
