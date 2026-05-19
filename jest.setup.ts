class IntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return []; }
  root = null;
  rootMargin = '';
  thresholds = [];
}

class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return []; }
}

if (typeof window !== 'undefined') {
  window.IntersectionObserver = IntersectionObserver;
  window.ResizeObserver = ResizeObserver;
}
