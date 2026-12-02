import "./LivingHoneyCanvas.css";

/**
 * Razor-sharp, zero-blur, bright honey-gold ↔ caramel ↔ roasted coffee shifting backdrop.
 * Uses ZERO <canvas>, ZERO JS animation loops, and ZERO filter: blur() — pure GPU
 * compositor opacity crossfades between crisp HD CSS gradients inside `contain: strict`
 * for locked 60–120fps across desktop, tablet, and mobile.
 */
export default function LivingHoneyCanvas({ variant = "home" }) {
  return (
    <div className={`living-honey-canvas is-${variant}`} aria-hidden="true">
      <div className="lh-layer lh-layer-1" />
      <div className="lh-layer lh-layer-2" />
      <div className="lh-layer lh-layer-3" />
      <div className="lh-satin-sheen" />
    </div>
  );
}
