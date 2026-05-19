import { generateId, generateVisitorId } from '../idGenerator';

jest.mock('uuid', () => ({
  v4: jest.fn(() => 'mock-uuid-v4-id'),
}));

describe('generateId', () => {
  it('should return a UUID string', () => {
    const id = generateId();
    expect(id).toBe('mock-uuid-v4-id');
  });

  it('should return different ids on multiple calls', () => {
    const { v4 } = require('uuid');
    (v4 as jest.Mock).mockReturnValueOnce('id-1').mockReturnValueOnce('id-2');
    
    const id1 = generateId();
    const id2 = generateId();
    
    expect(id1).toBe('id-1');
    expect(id2).toBe('id-2');
  });
});

describe('generateVisitorId', () => {
  it('should return a string starting with "visitor_"', () => {
    const id = generateVisitorId();
    expect(id).toMatch(/^visitor_/);
  });

  it('should contain a timestamp', () => {
    const before = Date.now();
    const id = generateVisitorId();
    const after = Date.now();
    
    const timestampPart = parseInt(id.split('_')[1]);
    expect(timestampPart).toBeGreaterThanOrEqual(before);
    expect(timestampPart).toBeLessThanOrEqual(after);
  });

  it('should contain a random string part', () => {
    const id = generateVisitorId();
    const parts = id.split('_');
    expect(parts.length).toBe(3);
    expect(parts[2].length).toBeGreaterThan(0);
  });

  it('should generate unique ids', () => {
    const ids = new Set<string>();
    for (let i = 0; i < 100; i++) {
      ids.add(generateVisitorId());
    }
    expect(ids.size).toBe(100);
  });
});
