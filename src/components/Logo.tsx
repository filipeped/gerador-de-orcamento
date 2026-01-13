import { Leaf } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogoProps {
  variant?: "default" | "white";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Logo({ variant = "default", size = "md", className }: LogoProps) {
  const sizes = {
    sm: { icon: 20, text: "text-lg" },
    md: { icon: 28, text: "text-2xl" },
    lg: { icon: 36, text: "text-3xl" },
  };

  const colors = {
    default: {
      icon: "text-primary",
      text: "text-foreground",
      pro: "text-primary",
    },
    white: {
      icon: "text-primary-foreground",
      text: "text-primary-foreground",
      pro: "text-verde-200",
    },
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className={cn(
        "relative flex items-center justify-center rounded-xl p-1.5",
        variant === "default" ? "bg-verde-100" : "bg-primary-foreground/10"
      )}>
        <Leaf 
          size={sizes[size].icon} 
          className={cn(colors[variant].icon, "transform -rotate-12")} 
          strokeWidth={2.5}
        />
      </div>
      <span className={cn(
        "font-display font-bold tracking-tight",
        sizes[size].text,
        colors[variant].text
      )}>
        JARDINE<span className={colors[variant].pro}>I</span>
      </span>
    </div>
  );
}
