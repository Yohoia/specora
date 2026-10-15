'use client';

// Copied into the temporary browser checkout only; never published by the real app.
import { StrictMode, useCallback, useState } from 'react';
import gsap from 'gsap';
import { Header } from '@/components/atlas/shell/Header';
import { useDebouncedCallback } from '@/hooks/atlas/use-debounced-callback';

function DelayedProbe({
  revision,
  delay,
  onDelivery,
}: {
  revision: number;
  delay: number;
  onDelivery: (value: number) => void;
}) {
  const callback = useCallback(() => onDelivery(revision), [revision, onDelivery]);
  const delayed = useDebouncedCallback(callback, delay);
  const [pending, setPending] = useState(false);
  return (
    <div>
      <button onClick={() => delayed()}>Schedule</button>
      <button onClick={() => setPending(delayed.isPending())}>Check pending</button>
      <button onClick={() => delayed.cancel()}>Cancel</button>
      <button onClick={() => delayed.flush()}>Flush</button>
      <output data-testid="pending">{String(pending)}</output>
    </div>
  );
}

export default function ReviewProbe() {
  const [mounted, setMounted] = useState(true);
  const [headerMounted, setHeaderMounted] = useState(true);
  const [revision, setRevision] = useState(0);
  const [delay, setDelay] = useState(1000);
  const [renders, setRenders] = useState(0);
  const [deliveries, setDeliveries] = useState<number[]>([]);
  const [timelines, setTimelines] = useState(0);
  const deliver = useCallback((value: number) => setDeliveries((values) => [...values, value]), []);
  return (
    <main style={{ position: 'relative', zIndex: 50, padding: '100px 20px' }}>
      <button onClick={() => setMounted((value) => !value)}>Toggle callback</button>
      <button onClick={() => setRevision((value) => value + 1)}>Change callback</button>
      <button onClick={() => setDelay((value) => value + 100)}>Change delay</button>
      <StrictMode>
        {mounted && <DelayedProbe revision={revision} delay={delay} onDelivery={deliver} />}
      </StrictMode>
      <output data-testid="deliveries">{JSON.stringify(deliveries)}</output>
      <button onClick={() => setRenders((value) => value + 1)}>Rerender header</button>
      <button onClick={() => setHeaderMounted((value) => !value)}>Toggle header</button>
      <button
        onClick={() => setTimelines(gsap.globalTimeline.getChildren(true, false, true).length)}
      >
        Count timelines
      </button>
      <output data-testid="timelines">{timelines}</output>
      <div style={{ display: 'none' }} data-render={renders}>
        {headerMounted && <Header />}
      </div>
    </main>
  );
}
