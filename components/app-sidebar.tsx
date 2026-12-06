"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { AppSidebarClient } from "@/components/app-sidebar-client";
import type { Project } from "@prisma/client";

export function AppSidebar() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  // Refetch on navigation so newly created projects show up.
  const pathname = usePathname();

  useEffect(() => {
    let cancelled = false;

    async function loadProjects() {
      try {
        const response = await fetch("/api/sidebar-projects", {
          cache: "no-store",
        });
        if (!response.ok) return;
        const data = (await response.json()) as Project[];

        if (!cancelled && Array.isArray(data)) {
          setProjects(data);
        }
      } catch {
        // Keep the last known list if the request fails.
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProjects();

    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return <AppSidebarClient projects={projects} loading={loading} />;
}
