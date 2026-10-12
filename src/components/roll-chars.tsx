'use client';
import { motion, useReducedMotion } from 'motion/react';

/**
 * 大标题逐字入场（效果来源：francobollimontilessini.com 复刻 ·
 * 首页 MONTI/LESSINI 的 SplitText chars stagger，expo.out + from center）。
 */
export function RollChars({
  text,
  className,
  lang,
  delay = 0,
}: {
  text: string;
  className?: string;
  lang?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  const chars = Array.from(text);
  const center = (chars.length - 1) / 2;
  return (
    <motion.span
      className={className}
      lang={lang}
      aria-label={text}
      initial="rest"
      animate="show"
      variants={{
        rest: {},
        show: { transition: { staggerChildren: 0.024, delayChildren: delay } },
      }}
    >
      {chars.map((char, index) => (
        <motion.span
          key={`${char}-${index}`}
          aria-hidden="true"
          style={{ display: 'inline-block', willChange: 'transform' }}
          variants={{
            rest: {
              y: reduced ? '0%' : '110%',
              opacity: reduced ? 1 : 0,
            },
            show: {
              y: '0%',
              opacity: 1,
              transition: {
                // from center：离中心越远越晚，等价源站 stagger.from="center"
                delay: reduced ? 0 : Math.abs(index - center) * 0.03,
                duration: reduced ? 0 : 0.9,
                ease: [0.16, 1, 0.3, 1],
              },
            },
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </motion.span>
      ))}
    </motion.span>
  );
}
