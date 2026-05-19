import { generateId, generateVisitorId } from '../idGenerator';

jest.mock('uuid', () => ({
  v4: jest.fn(() => 'mock-uuid-' + Math.random().toString(36).substr(2, 9))
}));

describe('idGenerator', () => {
  describe('generateId', () => {
    it('should generate a string', () => {
      const result = generateId();
      expect(typeof result).toBe('string');
    });

    it('should use uuid v4 to generate id', () => {
      const result = generateId();
      expect(result).toMatch(/^mock-uuid-/);
    });
  });

  describe('generateVisitorId', () => {
    it('should generate a string', () => {
      const result = generateVisitorId();
      expect(typeof result).toBe('string');
    });

    it('should start with "visitor_"', () => {
      const result = generateVisitorId();
      expect(result.startsWith('visitor_')).toBe(true);
    });

    it('should contain a timestamp', () => {
      const before = Date.now();
      const result = generateVisitorId();
      const after = Date.now();
      const timestamp = parseInt(result.split('_')[1]);
      expect(timestamp).toBeGreaterThanOrEqual(before);
      expect(timestamp).toBeLessThanOrEqual(after);
    });

    it('should be unique for subsequent calls', () => {
      const id1 = generateVisitorId();
      const id2 = generateVisitorId();
      expect(id1).not.toBe(id2);
    });
  });
});
