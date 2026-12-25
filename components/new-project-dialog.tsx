"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createProject } from "@/actions/actions";
import { runAction } from "@/lib/run-action";
import { UserMultiSelect } from "@/components/user-multi-select";
import { PROJECT_ICONS, type ProjectIconName } from "@/lib/project-icons";
import { LIMITS, SLUG_PATTERN } from "@/lib/limits";

type User = { id: number; name: string; email: string };

const iconNames = Object.keys(PROJECT_ICONS) as ProjectIconName[];

export function NewProjectDialog({
  users,
  triggerLabel,
}: {
  users: User[];
  triggerLabel: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState<ProjectIconName>("Globe");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      const result = await runAction(createProject(formData));
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setError(null);
      setSelectedIcon("Globe");
      setOpen(false);
      if (result.id) router.push(`/projects/${result.id}`);
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setError(null);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="default">
          <Plus />
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent
        className="sm:max-w-md"
        // A stray click beside the dialog would throw away what was typed.
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>New Project</DialogTitle>
        </DialogHeader>
        {/* Not `action`: React resets the form once an action finishes, which
            would erase the text when a save fails. */}
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            handleSubmit(new FormData(event.currentTarget));
          }}
        >
          <input type="hidden" name="icon" value={selectedIcon} />

          <div className="flex flex-col gap-1.5">
            <Label>Icon</Label>
            <div className="grid grid-cols-10 gap-1">
              {iconNames.map((name) => {
                const Icon = PROJECT_ICONS[name];
                const active = selectedIcon === name;
                return (
                  <button
                    key={name}
                    type="button"
                    aria-label={`${name} icon`}
                    aria-pressed={active}
                    onClick={() => setSelectedIcon(name)}
                    className={`flex items-center justify-center rounded-md p-1.5 transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                    }`}
                  >
                    <Icon className="size-4" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="slug">Slug</Label>
            <Input
              id="slug"
              name="slug"
              placeholder="WEB"
              required
              maxLength={LIMITS.projectSlug}
              pattern={SLUG_PATTERN}
              title="Letters, numbers, dashes and underscores only"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              name="title"
              placeholder="Website for SCCS"
              required
              maxLength={LIMITS.projectTitle}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Project for keeping track of web development for SCCS"
              maxLength={LIMITS.projectDescription}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Members</Label>
            <UserMultiSelect users={users} name="memberIds" placeholder="Search members..." />
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
