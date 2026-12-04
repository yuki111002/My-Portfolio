import { SIGNATURE_PATH, SIGNATURE_VIEWBOX } from '@/data/signaturePath';

export default function SignatureMark({
  className = '',
  strokeWidth = 3,
  animate = false,
  ariaLabel = 'Nathaniel Yu signature',
  decorative = false,
  ...props
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={SIGNATURE_VIEWBOX}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      data-signature-mark="true"
      aria-hidden={decorative ? 'true' : undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : ariaLabel}
      className={`${animate ? 'signature-draw-on ' : ''}${className}`.trim()}
      {...props}
    >
      <path d={SIGNATURE_PATH} />
    </svg>
  );
}
