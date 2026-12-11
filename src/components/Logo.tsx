export default function Logo({ size = "md", light = false }: { size?: "md" | "lg"; light?: boolean }) {
  const textCls =
    size === "lg"
      ? "text-2xl sm:text-3xl"
      : "text-lg sm:text-xl";
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        viewBox="0 0 24 24"
        className={size === "lg" ? "h-9 w-9 text-gold-500" : "h-7 w-7 text-gold-500"}
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12 13.4c-2.95 0-5.6 2.05-5.6 4.3 0 1.5 1.15 2.4 2.5 2.4 1 0 1.85-.5 3.1-.5s2.1.5 3.1.5c1.35 0 2.5-.9 2.5-2.4 0-2.25-2.65-4.3-5.6-4.3zM6.1 8.5c-1.25-.4-2.7.45-3.1 1.85-.4 1.35.45 2.7 1.75 3.1 1.25.4 2.7-.45 3.1-1.85.4-1.4-.45-2.7-1.75-3.1zm11.8 0c-1.3.4-2.15 1.7-1.75 3.1.4 1.4 1.85 2.25 3.1 1.85 1.3-.4 2.15-1.75 1.75-3.1-.4-1.4-1.85-2.25-3.1-1.85zM9.2 4.8c-1.35-.3-2.8.7-3.1 2.15-.3 1.35.65 2.7 2 3 1.35.3 2.8-.7 3.1-2.15.3-1.35-.65-2.7-2-3zm5.6 0c-1.35.3-2.3 1.65-2 3 .3 1.45 1.75 2.45 3.1 2.15 1.35-.3 2.3-1.65 2-3-.3-1.45-1.75-2.45-3.1-2.15z" />
      </svg>
      <span
        className={`font-display font-semibold tracking-wide ${textCls} ${
          light ? "text-cream-50" : "text-charcoal-900"
        }`}
      >
        Poodles <span className="italic text-gold-500">&amp;</span> Poms
      </span>
    </span>
  );
}
