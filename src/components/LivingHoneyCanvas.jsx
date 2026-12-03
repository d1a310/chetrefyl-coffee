import "./LivingHoneyCanvas.css";
import ScrollCoffeePour from "./ScrollCoffeePour";

/**
 * Razor-sharp, zero-blur, bright honey-gold ↔ caramel ↔ roasted coffee shifting backdrop
 * paired with a 60fps scroll-driven pouring espresso & filling crystal barista glass cup.
 */
export default function LivingHoneyCanvas({ variant = "home" }) {
  return (
    <div className={`living-honey-canvas is-${variant}`} aria-hidden="true">
      <div className="lh-layer lh-layer-1" />
      <div className="lh-layer lh-layer-2" />
      <div className="lh-layer lh-layer-3" />
      <div className="lh-satin-sheen" />
      <ScrollCoffeePour active={variant !== "lab"} />
    </div>
  );
}
