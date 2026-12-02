/**
 * Frameless 3D sculpted chetrefyl© brand logo used across the navbar & footer.
 * Uses a single crisp HD image with layered bronze-copper 3D bevel shadows for
 * instant 60fps compositing across desktop, tablet, and mobile.
 */
export default function BrandLogo({ variant = "header" }) {
  return (
    <span className={`brand-logo-3d-wrap brand-logo-3d-${variant}`}>
      <span className="brand-logo-3d-stage" aria-hidden="true">
        <img
          src="/media/chetrefyl-logo-copper.png"
          alt=""
          className="brand-logo-3d-layer brand-logo-3d-depth"
          draggable={false}
        />
        <img
          src="/media/chetrefyl-logo-cutout.png"
          alt="chetrefyl© — işler çetrefilleşti?"
          className="brand-logo-3d-layer brand-logo-3d-front"
          draggable={false}
        />
      </span>
    </span>
  );
}
