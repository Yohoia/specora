type IconName = 'external' | 'chevron' | 'check' | 'copy' | 'download' | 'wrap';
const paths: Record<IconName, string[]> = {
  external: [
    'M14 3h7v7',
    'M21 3 10 14',
    'M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5',
  ],
  chevron: ['m7 10 5 5 5-5'],
  check: ['m5 12 4 4L19 6'],
  copy: ['M9 9h12v12H9z', 'M15 9V3H3v12h6'],
  download: ['M12 3v12', 'm7 10 5 5 5-5', 'M4 16v5h16v-5'],
  wrap: ['M3 6h18', 'M3 12h14a3 3 0 0 1 0 6h-5', 'm14 16-2 2 2 2', 'M3 18h4'],
};
export function Icon({ name }: { name: IconName }) {
  return (
    <svg
      className="icon"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name].map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}
