/** Slowly drifting pastel blobs behind everything (paused under reduced motion via CSS). */
export function Blobs() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-24 -left-24 size-80 rounded-full bg-blush opacity-70 blur-3xl animate-drift-a" />
      <div className="absolute top-1/3 -right-28 size-96 rounded-full bg-lavender opacity-70 blur-3xl animate-drift-b" />
      <div className="absolute -bottom-32 left-1/4 size-96 rounded-full bg-peach opacity-70 blur-3xl animate-drift-c" />
    </div>
  );
}
