import { buildPageItems } from './pagination';

const render = (n: number, k: number) =>
  buildPageItems(n, k)
    .map((i) =>
      'ellipsis' in i ? '…' : i.current ? `[${i.page}]` : `${i.page}`,
    )
    .join(' ');

describe('buildPageItems', () => {
  it('shows a single page', () => {
    expect(render(1, 1)).toBe('[1]');
  });

  it('shows everything when there are few pages', () => {
    expect(render(2, 5)).toBe('1 [2] 3 4 5');
  });

  it('slides with the current page: 1, n-1, n, n+1, k-2, k-1, k', () => {
    expect(render(1, 20)).toBe('[1] 2 … 18 19 20');
    expect(render(2, 20)).toBe('1 [2] 3 … 18 19 20');
    expect(render(10, 20)).toBe('1 … 9 [10] 11 … 18 19 20');
    expect(render(20, 20)).toBe('1 … 18 19 [20]');
  });

  it('fills a one-page gap instead of an ellipsis', () => {
    expect(render(5, 20)).toBe('1 … 4 [5] 6 … 18 19 20');
    expect(render(4, 20)).toBe('1 2 3 [4] 5 … 18 19 20');
    expect(render(16, 20)).toBe('1 … 15 [16] 17 18 19 20');
  });
});
