export function FractionDisplay({
  numerator,
  denominator,
  mixed = false,
  className = "",
}: {
  numerator: number;
  denominator: number;
  mixed?: boolean;
  className?: string;
}) {
  if (denominator === 1) {
    return <span className={`inline-block align-middle tabular-nums ${className}`}>{numerator}</span>;
  }

  const sign = numerator < 0 ? "−" : "";
  const absoluteNumerator = Math.abs(numerator);
  const whole = Math.floor(absoluteNumerator / denominator);
  const remainder = absoluteNumerator % denominator;

  if (mixed && whole > 0) {
    return (
      <span className={`inline-flex items-center gap-1 align-middle tabular-nums ${className}`} aria-label={`${numerator}/${denominator}`}>
        <span>{sign}{whole}</span>
        {remainder > 0 && (
          <span className="inline-flex flex-col items-center text-[0.78em] leading-tight">
            <span className="px-1">{remainder}</span>
            <span className="w-full border-t border-current" />
            <span className="px-1">{denominator}</span>
          </span>
        )}
      </span>
    );
  }

  return (
    <span className={`inline-flex flex-col items-center align-middle leading-tight tabular-nums ${className}`} aria-label={`${numerator}/${denominator}`}>
      <span className="px-1">{sign}{absoluteNumerator}</span>
      <span className="w-full border-t border-current" />
      <span className="px-1">{denominator}</span>
    </span>
  );
}
