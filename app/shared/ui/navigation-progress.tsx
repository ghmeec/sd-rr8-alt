import { useNavigation } from "react-router";
import { useSpinDelay } from "spin-delay";

export function NavigationProgress() {
  const busy = useNavigation().state !== "idle";
  // Only show after 150ms; once shown, keep for at least 300ms. Fast loads never flash.
  const show = useSpinDelay(busy, { delay: 150, minDuration: 300 });
  return (
    <div
      role="progressbar"
      aria-label="Loading page"
      aria-hidden={!show}
      className={`fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-zinc-900 transition-transform duration-700 ease-out dark:bg-white ${
        show ? "scale-x-90" : "scale-x-0"
      }`}
    />
  );
}
