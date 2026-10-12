'use client';
import { createContext, useContext, useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react';
const CopyContext = createContext<(value: string, label?: string) => Promise<void>>(async () => {});
export function InteractionProvider({ children }: { children: React.ReactNode }) {
  const [notice, setNotice] = useState('');
  const [manual, setManual] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  async function copy(value: string, label = '内容') {
    try {
      await navigator.clipboard.writeText(value);
      setNotice(`已复制${label}`);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setNotice(''), 2400);
    } catch {
      setManual(value);
    }
  }
  const reduced = useReducedMotion();
  return (
    <MotionConfig reducedMotion="user">
      <CopyContext.Provider value={copy}>
        {children}
        <AnimatePresence>
          {notice && (
            <motion.div
              key="notice"
              className="toast"
              role="status"
              initial={{ opacity: 0, y: reduced ? 0 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduced ? 0 : 6 }}
            >
              {notice}
            </motion.div>
          )}
        </AnimatePresence>
        {manual !== null && (
          <div className="manual-copy" role="region" aria-label="手动复制">
            <p>浏览器未允许复制，请选择下方内容手动复制。</p>
            <textarea
              aria-label="待复制内容"
              readOnly
              value={manual}
              ref={(el) => {
                el?.focus();
                el?.select();
              }}
            />
            <button onClick={() => setManual(null)}>关闭</button>
          </div>
        )}
      </CopyContext.Provider>
    </MotionConfig>
  );
}
export const useCopy = () => useContext(CopyContext);
export function CopyButton({
  value,
  label = '内容',
  children,
  className,
}: {
  value: string;
  label?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const copy = useCopy();
  return (
    <button className={className} onClick={() => copy(value, label)}>
      {children}
    </button>
  );
}
