// 源行号: mirror/_pretty/_app-bf3e08aca0650d4a.js:3132-3210 (module 1296, debounce)
// 语义等价重写（minified 闭包展开）；行为签名: debounce(fn, wait) => {call, cancel, flush}
interface DebounceOptions {
  leading?: boolean;
  trailing?: boolean;
  maxWait?: number;
}

export function debounce<Args extends unknown[], Result, This>(
  func: (this: This, ...args: Args) => Result,
  wait: number = 0,
  options?: DebounceOptions,
) {
  let lastArgs: Args | undefined;
  let lastThis: This | undefined;
  let maxWait: number | undefined;
  let result: Result | undefined;
  let timerId: ReturnType<typeof setTimeout> | undefined;
  let lastCallTime: number | undefined;
  let lastInvokeTime = 0;
  let leading = false;
  let trailing = true;

  if (typeof func !== 'function') {
    throw new TypeError('Expected a function');
  }
  wait = wait || 0;
  if (typeof options === 'object' && options !== null) {
    leading = !!options.leading;
    if ('maxWait' in options) maxWait = Math.max(+(options.maxWait ?? 0) || 0, wait);
    trailing = 'trailing' in options ? !!options.trailing : trailing;
  }

  function invokeFunc(time: number) {
    const args = lastArgs;
    const thisArg = lastThis;
    lastArgs = lastThis = undefined;
    lastInvokeTime = time;
    // Invocation follows a recorded call; preserve its argument tuple and receiver.
    result = func.apply(thisArg as This, args!);
    return result;
  }

  function leadingEdge(time: number) {
    lastInvokeTime = time;
    timerId = setTimeout(timerExpired, wait);
    return leading ? invokeFunc(time) : result;
  }

  function remainingWait(time: number) {
    const timeSinceLastCall = time - (lastCallTime ?? NaN);
    const timeSinceLastInvoke = time - lastInvokeTime;
    const timeWaiting = wait - timeSinceLastCall;
    return maxWait !== undefined
      ? Math.min(timeWaiting, Number(maxWait) - timeSinceLastInvoke)
      : timeWaiting;
  }

  function shouldInvoke(time: number) {
    const timeSinceLastCall = time - (lastCallTime ?? NaN);
    const timeSinceLastInvoke = time - lastInvokeTime;
    return (
      lastCallTime === undefined ||
      timeSinceLastCall >= wait ||
      timeSinceLastCall < 0 ||
      (maxWait !== undefined && timeSinceLastInvoke >= Number(maxWait))
    );
  }

  function timerExpired() {
    const time = Date.now();
    if (shouldInvoke(time)) {
      timerId = undefined;
      if (trailing && lastArgs) return invokeFunc(time);
      lastArgs = lastThis = undefined;
      return result;
    }
    timerId = setTimeout(timerExpired, remainingWait(time));
    return result;
  }

  function debounced(this: This, ...args: Args) {
    const time = Date.now();
    const isInvoking = shouldInvoke(time);
    lastArgs = args;
    // Keep the caller's receiver until the delayed invocation.
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    lastThis = this;
    lastCallTime = time;
    if (isInvoking) {
      if (timerId === undefined) return leadingEdge(lastCallTime);
      if (maxWait !== undefined) {
        clearTimeout(timerId);
        timerId = setTimeout(timerExpired, wait);
        return invokeFunc(lastCallTime);
      }
    }
    if (timerId === undefined) {
      timerId = setTimeout(timerExpired, wait);
    }
    return result;
  }

  debounced.cancel = function () {
    if (timerId !== undefined) clearTimeout(timerId);
    lastInvokeTime = 0;
    lastArgs = lastCallTime = lastThis = timerId = undefined;
  };
  debounced.flush = function () {
    if (timerId === undefined) return result;
    clearTimeout(timerId);
    timerId = undefined;
    if (trailing && lastArgs) return invokeFunc(Date.now());
    lastArgs = lastThis = undefined;
    return result;
  };
  debounced.isPending = function () {
    return timerId !== undefined;
  };
  return debounced;
}
