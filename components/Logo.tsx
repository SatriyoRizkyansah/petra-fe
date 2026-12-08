import { PanelsTopLeft } from "lucide-react";

export default function Logo({ size = 40 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="dashboard-logo"
      style={{ width: size, height: size }}
    >
      <PanelsTopLeft size={Math.round(size * 0.5)} />
    </span>
  );
}
