/**
 * Accent words with a hand-drawn brush underline that draws itself in on load.
 * `textClass` colours the words, `strokeClass` colours the underline.
 */
export default function Swash({ children, textClass = 'text-royal-600', strokeClass = 'text-leaf-400', delay = 600 }) {
  return (
    <span className={`relative inline-block ${textClass}`}>
      <span className="relative z-10">{children}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 300 24"
        preserveAspectRatio="none"
        className={`absolute -bottom-[0.06em] left-[-2%] z-0 h-[0.32em] w-[104%] ${strokeClass}`}
      >
        <path
          d="M4 17 C 55 7, 120 5, 175 9 S 262 18, 296 8"
          fill="none"
          stroke="currentColor"
          strokeWidth="7"
          strokeLinecap="round"
          pathLength="1"
          className="swash-path"
          style={{ animationDelay: `${delay}ms` }}
        />
      </svg>
    </span>
  );
}
