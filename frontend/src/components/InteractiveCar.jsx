import React, { useState } from "react";

// Clickable points on the car image (positions are % of the image size).
const HOTSPOTS = [
  { id: "lights", label: "Headlights", x: 42, y: 50, info: "LED headlights. If a bulb warning shows on the dashboard, check the fuse first." },
  { id: "engine", label: "Engine", x: 32, y: 37, info: "1.5L Turbo engine (192 hp). Change the oil every 10,000 km." },
  { id: "wheels", label: "Wheels", x: 56, y: 65, info: "Check tyre pressure monthly: about 33 psi. Rotate tyres every 10,000 km." },
  { id: "trunk", label: "Trunk", x: 89, y: 38, info: "473 litres of space. The spare tyre and jack are under the floor." }
];

/** Honda Accord picture that tilts with the mouse and shows info when a point is clicked. */
export default function InteractiveCar() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(null);

  // Tilt the picture a little toward the mouse position.
  function handleMove(e) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    setTilt({ x: y * -10, y: x * 10 });
  }

  const spot = HOTSPOTS.find((h) => h.id === active);

  return (
    <section className="car-showcase">
      <h2>Honda Accord</h2>
      <p>Move the mouse over the car and click a point to learn more</p>

      <div
        className="car-stage"
        onMouseMove={handleMove}
        onMouseLeave={() => setTilt({ x: 0, y: 0 })}
        style={{ transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
      >
        <img src="/accord.png" alt="Honda Accord" className="car-image" />

        {HOTSPOTS.map((h) => (
          <button
            key={h.id}
            className={`hotspot ${active === h.id ? "active" : ""}`}
            style={{ left: `${h.x}%`, top: `${h.y}%` }}
            onClick={() => setActive(active === h.id ? null : h.id)}
            aria-label={h.label}
          />
        ))}
      </div>

      {spot && (
        <div className="hotspot-info" role="status">
          <strong>{spot.label}</strong>
          <p>{spot.info}</p>
        </div>
      )}
    </section>
  );
}
