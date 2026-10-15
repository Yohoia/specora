import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { debounce } from '../../src/lib/atlas/debounce';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(0);
});
afterEach(() => vi.useRealTimers());

test('resize bursts deliver only the latest value after the quiet interval', () => {
  const callback = vi.fn((size: number) => size * 2);
  const delayed = debounce(callback, 100);
  delayed(400);
  vi.advanceTimersByTime(50);
  delayed(800);
  vi.advanceTimersByTime(99);
  expect(callback).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(callback).toHaveBeenCalledExactlyOnceWith(800);
  expect(delayed.isPending()).toBe(false);
  expect(delayed.flush()).toBe(1600);
  expect(callback).toHaveBeenCalledTimes(1);
});

test('a delayed method retains its caller and latest arguments', () => {
  const receiver = { prefix: 'initial' };
  const calls: string[] = [];
  const delayed = debounce(function (this: typeof receiver, value: string) {
    calls.push(`${this.prefix}:${value}`);
  }, 100);
  delayed.call(receiver, 'first');
  delayed.call(receiver, 'last');
  receiver.prefix = 'updated';
  vi.advanceTimersByTime(100);
  expect(calls).toEqual(['updated:last']);
});

test('cancellation prevents work after unmount and permits a new subscription', () => {
  const callback = vi.fn();
  const delayed = debounce(callback, 100);
  delayed();
  expect(delayed.isPending()).toBe(true);
  delayed.cancel();
  vi.advanceTimersByTime(200);
  expect(callback).not.toHaveBeenCalled();
  expect(delayed.isPending()).toBe(false);
  delayed();
  vi.advanceTimersByTime(100);
  expect(callback).toHaveBeenCalledTimes(1);
});

test('maxWait delivers the latest value during a continuous input burst', () => {
  const callback = vi.fn();
  const delayed = debounce(callback, 100, { maxWait: 250 });
  delayed(0);
  for (let index = 1; index <= 3; index++) {
    vi.advanceTimersByTime(80);
    delayed(index);
  }
  expect(callback).not.toHaveBeenCalled();
  vi.advanceTimersByTime(10);
  expect(callback).toHaveBeenCalledExactlyOnceWith(3);
});

test('flush immediately delivers pending work and clears its timer', () => {
  const callback = vi.fn((value: number) => value * 2);
  const delayed = debounce(callback, 100);
  delayed(4);
  expect(delayed.flush()).toBe(8);
  expect(callback).toHaveBeenCalledExactlyOnceWith(4);
  expect(delayed.isPending()).toBe(false);
  expect(vi.getTimerCount()).toBe(0);
  vi.advanceTimersByTime(200);
  expect(callback).toHaveBeenCalledTimes(1);
});

test('options without maxWait still wait for the complete quiet interval', () => {
  const callback = vi.fn();
  const delayed = debounce(callback, 100, { trailing: true });
  delayed('first');
  vi.advanceTimersByTime(50);
  delayed('last');
  expect(callback).not.toHaveBeenCalled();
  vi.advanceTimersByTime(99);
  expect(callback).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(callback).toHaveBeenCalledExactlyOnceWith('last');
});
