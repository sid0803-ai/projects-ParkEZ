/* eslint-disable @next/next/no-img-element -- images come from uploads or arbitrary https hosts */

/** Listing photo with a neutral placeholder when the owner has not added one. */
export default function ParkingImage({ src, alt, className = "" }: { src?: string | null; alt: string; className?: string }) {
  if (!src) {
    return (
      <div className={`grid place-items-center bg-gradient-to-br from-brand-50 to-brand-100 text-4xl font-bold text-brand-500 ${className}`}>
        P
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" className={`object-cover ${className}`} />;
}
