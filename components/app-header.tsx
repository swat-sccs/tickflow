"use client";

import { Moon, Sun, Folder, CircleDot } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Share_Tech } from "next/font/google";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
const shareTech = Share_Tech({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-share-tech",
});

type SearchResults = {
  projects: { slug: string; title: string; id: number }[];
  tasks: { id: number; title: string; projectId: number }[];
};

const EMPTY_RESULTS: SearchResults = { projects: [], tasks: [] };

const GROUP_CLASS =
  "p-1 **:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:py-1.5";
const ITEM_CLASS = "rounded-md px-2 py-1.5 font-normal";

function SearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [fetched, setFetched] = useState<{
    query: string;
    results: SearchResults;
  }>({ query: "", results: EMPTY_RESULTS });
  const [open, setOpen] = useState(false);

  const trimmed = query.trim();

  useEffect(() => {
    if (!trimmed) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data: SearchResults = await res.json();
        setFetched({ query: trimmed, results: data });
        setOpen(true);
      } catch {
        // Aborted or network error: keep the previous results.
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed]);

  // Only show results that belong to the current query.
  const current = trimmed !== "" && fetched.query === trimmed;
  const { projects, tasks } = current ? fetched.results : EMPTY_RESULTS;
  const isOpen = open && current;

  const openProject = (id: number) => {
    router.push(`/projects/${id}`);
    setQuery("");
    setOpen(false);
  };

  return (
    <div className="h-10 w-full max-w-sm">
      <Command
        shouldFilter={false}
        label="Search projects and tickets"
        className="relative h-10 overflow-visible rounded-lg bg-transparent p-0"
      >
        <div className="h-10 overflow-hidden rounded-lg border bg-popover p-1">
          <CommandInput
            placeholder="Search..."
            value={query}
            onValueChange={setQuery}
            onBlur={() => setOpen(false)}
            onFocus={() => setOpen(true)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setOpen(false);
            }}
          />
        </div>
        <CommandList
          hidden={!isOpen}
          // Keeps the focus in the search box, so a click is not lost.
          onMouseDown={(event) => event.preventDefault()}
          className="absolute top-full right-0 left-0 z-50 mt-1 rounded-lg border bg-popover text-popover-foreground shadow-md"
        >
          {isOpen && projects.length === 0 && tasks.length === 0 && (
            <p className="px-3 py-2.5 text-sm text-muted-foreground">
              No projects or tickets found.
            </p>
          )}
          {isOpen && projects.length > 0 && (
            <CommandGroup heading="Projects" className={GROUP_CLASS}>
              {projects.map((p) => (
                <CommandItem
                  key={p.id}
                  value={`project-${p.id}`}
                  onSelect={() => openProject(p.id)}
                  className={ITEM_CLASS}
                >
                  <Folder className="size-4 shrink-0 text-muted-foreground" />
                  {p.title}
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          {isOpen && projects.length > 0 && tasks.length > 0 && (
            <div className="mx-1 h-px bg-border/50" />
          )}
          {isOpen && tasks.length > 0 && (
            <CommandGroup heading="Tickets" className={GROUP_CLASS}>
              {tasks.map((t) => (
                <CommandItem
                  key={t.id}
                  value={`ticket-${t.id}`}
                  onSelect={() => openProject(t.projectId)}
                  className={ITEM_CLASS}
                >
                  <CircleDot className="size-4 shrink-0 text-muted-foreground" />
                  {t.title}
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </Command>
    </div>
  );
}

function ModeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      variant="outline"
      size="icon"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Sun className="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
      <Moon className="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}

const AppHeader = () => {
  return (
    <header className="h-15 shrink-0 border-b bg-background text-foreground">
      <div className="grid h-full grid-cols-[auto_1fr_auto] items-center gap-2 px-3 sm:gap-4 sm:px-4">
        <div className="flex items-center gap-2">
          <Image
            src="/logo.png"
            // The image optimizer can't fetch it when the site has a password.
            unoptimized
            loading="eager"
            alt="tickflow"
            width={35}
            height={35}
          />
          <p aria-hidden className={`hidden text-2xl sm:block ${shareTech.className}`}>
            tickflow
          </p>
        </div>
        <div className="flex justify-center">
          <SearchBar />
        </div>
        <div className="flex gap-2">
          <ModeToggle />
        </div>
      </div>
    </header>
  );
};

export default AppHeader;
