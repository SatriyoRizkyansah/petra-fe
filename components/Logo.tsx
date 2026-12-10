import Image from "next/image";

export default function Logo({ size = 40 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="dashboard-logo"
      style={{ width: size, height: size }}
    >
      <Image
        src="/images/lemigas.webp"
        alt=""
        width={size}
        height={size}
        style={{ width: "100%", height: "100%", objectFit: "contain", padding: 3 }}
      />
    </span>
  );
}
