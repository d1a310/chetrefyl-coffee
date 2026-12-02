/**
 * Bespoke luxury vector emblem inspired by chetrefyl's signature tangled-thread cloud.
 * Integrates seamlessly on dark espresso or warm cream headers without boxy JPEG borders.
 */
export default function ChetrefylMark({ size = 24, color = "currentColor" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M15 28c-4.5 0-8-3-8-7s3.4-7 7.6-7c1.1-4.1 5-7 9.6-7 4.9 0 8.9 3.3 9.7 7.6 3.9.6 7.1 3.5 7.1 7.4 0 4.2-3.6 7-8.2 7H15Z"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14 23c2-5 9-7 13-3s2 9-4 8-7-7-1-11 12-1 12 5-6 8-11 5"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M21 15c5-3 11 1 9 6s-9 5-10 1 4-8 9-5"
        stroke={color}
        strokeWidth="1.05"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M19 29c-2 3.2-1 6.5 2.5 8 3 1.3 5.5-.5 4.2-2.6-1.1-1.7-3.8-.7-3.1 1.6.9 3 4.8 4.4 8.4 3.2"
        stroke={color}
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}
