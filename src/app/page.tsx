"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { destinoPadrao, obterRole } from "@/lib/session";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace(destinoPadrao(obterRole()));
  }, [router]);

  return null;
}
