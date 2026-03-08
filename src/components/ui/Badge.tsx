"use client";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "green" | "yellow" | "red" | "blue" | "gray" | "indigo";
  size?: "sm" | "md";
}

const colors = {
  green: "bg-green-50 text-green-700 border-green-200",
  yellow: "bg-yellow-50 text-yellow-700 border-yellow-200",
  red: "bg-red-50 text-red-700 border-red-200",
  blue: "bg-blue-50 text-blue-700 border-blue-200",
  gray: "bg-gray-50 text-gray-700 border-gray-200",
  indigo: "bg-indigo-50 text-indigo-700 border-indigo-200",
};

export default function Badge({ children, variant = "gray", size = "sm" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium
        ${colors[variant]}
        ${size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm"}`}
    >
      {children}
    </span>
  );
}

export function ReadinessBadge({ level, score }: { level: "green" | "yellow" | "red"; score: number }) {
  const labels = { green: "Investor Ready", yellow: "Needs Improvement", red: "Early Stage" };
  return (
    <Badge variant={level} size="md">
      <span className={`w-2 h-2 rounded-full mr-1.5 ${
        level === "green" ? "bg-green-500" : level === "yellow" ? "bg-yellow-500" : "bg-red-500"
      }`} />
      {labels[level]} ({score})
    </Badge>
  );
}
