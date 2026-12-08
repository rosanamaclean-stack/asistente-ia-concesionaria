// Recursos decorativos de la marca (assets/ del branding original).
export function SpeedLines({ className = "" }) {
  return (
    <svg viewBox="0 0 300 90" aria-hidden="true" className={className}>
      <path d="M12 12H290L260 28H0Z M12 36H235L205 52H0Z M12 60H175L145 76H0Z" fill="currentColor" />
    </svg>
  );
}

export function Underline({ className = "" }) {
  return (
    <svg viewBox="0 0 300 90" aria-hidden="true" preserveAspectRatio="none" className={className}>
      <path d="M0 48L300 20L278 37L0 62Z" fill="currentColor" />
      <path d="M45 70L250 49L230 57L45 77Z" fill="currentColor" opacity="0.45" />
    </svg>
  );
}