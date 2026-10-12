'use client';
import Image from 'next/image';

/**
 * 纸张纹理覆盖层（效果来源：francobollimontilessini.com 复刻 · PaperOverlay）。
 * desktop 端叠 paper.jpg + shadows.jpg（multiply 混合、opacity .35），给全站一层纸面质感。
 */
export function PaperOverlay() {
  return (
    <aside className="paper-overlay" aria-hidden="true">
      <Image
        src="/images/paper.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-left-top"
      />
      <Image
        src="/images/shadows.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="paper-overlay-shadow"
      />
    </aside>
  );
}
