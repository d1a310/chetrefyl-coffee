import { useEffect, useRef } from "react";
import "./CoffeeStageCinematic.css";

/**
 * Cinematic coffee-pour viewport.
 *
 * The reference supplied by the customer is a locked-camera, photorealistic
 * animated shot. The most faithful visual implementation is therefore a
 * high-resolution rendered sequence rather than the old procedural 3D stage.
 * Product selection, recipe data, pricing and cart behaviour stay live in React.
 */
export default function CoffeeStageCinematic({
  request,
  mode = "beans",
  isPouring = false,
}) {
  const videoRef = useRef(null);
  const previousRequestId = useRef(request?.id ?? 0);

  useEffect(() => {
    const video = videoRef.current;
    const nextId = request?.id ?? 0;
    if (!video || nextId === previousRequestId.current || nextId === 0) return;

    previousRequestId.current = nextId;
    try {
      video.pause();
      video.currentTime = 0;
      const playResult = video.play();
      if (playResult && typeof playResult.catch === "function") {
        playResult.catch(() => {});
      }
    } catch {
      // The poster remains visible if the browser cannot seek yet.
    }
  }, [request?.id]);

  return (
    <div
      className={`coffee-cinematic-stage ${isPouring ? "is-pouring" : ""}`}
      data-mode={mode}
      aria-label="Metal kepçeden kavrulmuş kahve çekirdeklerinin açık jüt çuvala döküldüğü sinematik sahne"
    >
      <div className="coffee-cinematic-ambient" aria-hidden="true" />
      <video
        ref={videoRef}
        className="coffee-cinematic-video"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        poster="/media/coffee-pour-poster.webp"
        aria-label="Kavrulmuş kahve çekirdekleri metal kepçeden tane tane jüt çuvala dökülüyor"
      >
        <source src="/media/coffee-pour-cinematic.webm" type="video/webm" />
        <source src="/media/coffee-pour-cinematic.mp4" type="video/mp4" />
      </video>
      <div className="coffee-cinematic-vignette" aria-hidden="true" />
      <div className="coffee-cinematic-film-grain" aria-hidden="true" />
      <div className="coffee-cinematic-corner coffee-cinematic-corner-left">
        <b>01</b><i /><span>ORIGIN TO BLEND</span>
      </div>
      <div className="coffee-cinematic-corner coffee-cinematic-corner-right">
        <span>ROASTED COFFEE BEANS</span><b>✦</b>
      </div>
      <div className="coffee-cinematic-status" aria-live="polite">
        <i className={isPouring ? "active" : ""} />
        {isPouring ? "KAHVE ÇUVALA DÖKÜLÜYOR" : "ARTISAN COFFEE · CINEMATIC POUR"}
      </div>
    </div>
  );
}
