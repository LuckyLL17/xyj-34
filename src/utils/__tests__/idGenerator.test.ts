import { generateId, generateVisitorId } from '../idGenerator';

jest.mock('uuid', () => ({
  v4: jest.fn(() => 'mock-uuid-12345'),
}));

describe('idGenerator', () => {
  describe('generateId', () => {
    it('should generate a UUID v4', () => {
      const result = generateId();
      expect(result).toBe('mock-uuid-12345');
    });

    it('should return a string', () => {
      const result = generateId();
      expect(typeof result).toBe('string');
    });
  });

  describe('generateVisitorId', () => {
    const realDateNow = Date.now.bind(global.Date);
    const realRandom = Math.random.bind(global.Math);

    beforeEach(() => {
      global.Date.now = jest.fn(() => 1234567890123);
      global.Math.random = jest.fn(() => 0.1234567890123456789);
    });

    afterEach(() => {
      global.Date.now = realDateNow;
      global.Math.random = realRandom;
    });

    it('should generate visitor id with correct format', () => {
      const result = generateVisitorId();
      expect(result).toMatch(/^visitor_\d+_[a-z0-9]{9}$/);
    });

    it('should start with "visitor_" prefix', () => {
      const result = generateVisitorId();
      expect(result.startsWith('visitor_')).toBe(true);
    });

    it('should include timestamp', () => {
      const result = generateVisitorId();
      expect(result).toContain('1234567890123');
    });

    it('should return a string', () => {
      const result = generateVisitorId();
      expect(typeof result).toBe('string');
    });

    it('should generate different ids on each call', () => {
      const first = generateVisitorId();
      global.Date.now = jest.fn(() => 1234567890124);
      global.Math.random = jest.fn(() => 0.987654321);
      const second = generateVisitorId();
      expect(first).not.toBe(second);
    });
  });
});
