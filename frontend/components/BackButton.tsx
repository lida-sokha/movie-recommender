"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export function BackButton() {
  const router = useRouter();

  return (
    <button
      onClick={() => router.back()}
      className="
        fixed top-6 left-6 z-50
        flex items-center gap-2
        rounded-full border border-white/10
        bg-black/40 backdrop-blur-md
        px-4 py-2 text-sm font-medium text-white
        transition-all hover:bg-black/60 hover:scale-105
      "
    >
      <ArrowLeft size={18} />
      Back
    </button>
  );
}
