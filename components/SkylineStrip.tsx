import Image from 'next/image';

/* Strip of Deans buildings that sits on the light page just above the dark closing bands.
   The artwork has a transparent sky (see .skyline in globals.css). */
export default function SkylineStrip() {
  return (
    <div className="skyline">
      <Image src="/img/skyline-strip.png" alt="Deans Group buildings across Peshawar, Islamabad and Karachi"
        fill sizes="100vw" />
    </div>
  );
}
