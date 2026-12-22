"use client";

import { useState, useRef } from "react";
import { Dot, SignalHigh, SignalMedium, SignalLow } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarGroup } from "@/components/ui/avatar";
import { Priority, Status } from "@prisma/client";
import { updateTaskStatus } from "@/actions/actions";
import { runAction } from "@/lib/run-action";
import { MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Task = {
  id: number;
  title: string;
  priority: Priority;
  status: Status;
  project: { title: string };
  assignees: { userId: number; user: { name: string } }[];
};

type Column = { status: Status; label: string; color: string };

const priorityIcon: Record<Priority, React.ReactNode> = {
  low:    <SignalLow  className="size-3.5 text-green-500" />,
  medium: <SignalMedium className="size-3.5 text-orange-500" />,
  high:   <SignalHigh  className="size-3.5 text-red-500" />,
};

function initials(name: string) {
  return name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
}

// Drag and drop needs a mouse; this menu lets keyboard and touch users move
// cards too.
function MoveMenu({
  task,
  columns,
  onMove,
}: {
  task: Task;
  columns: Column[];
  onMove: (task: Task, toStatus: Status) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Move "${task.title}"`}
          className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <MoreHorizontal className="size-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Move to</DropdownMenuLabel>
        {columns
          .filter(col => col.status !== task.status)
          .map(col => (
            <DropdownMenuItem
              key={col.status}
              onSelect={() => onMove(task, col.status)}
              className="flex items-center gap-2"
            >
              <span
                className="size-2 rounded-full shrink-0"
                style={{ backgroundColor: col.color }}
              />
              {col.label}
            </DropdownMenuItem>
          ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function KanItem({
  task,
  columns,
  onDragStart,
  onMove,
}: {
  task: Task;
  columns: Column[];
  onDragStart: (task: Task) => void;
  onMove: (task: Task, toStatus: Status) => void;
}) {
  return (
    <Card
      className="w-full rounded-xl pt-0 pb-2 bg-background/80 cursor-grab active:cursor-grabbing active:opacity-50"
      draggable
      onDragStart={() => onDragStart(task)}
    >
      <CardHeader className="items-start gap-1.5 px-4 pt-4">
        <p className="flex w-full items-center text-xs font-medium text-muted-foreground">
          <span className="truncate">{task.project.title}</span>
          <span className="ml-auto flex items-center gap-1">
            {priorityIcon[task.priority]}
            <MoveMenu task={task} columns={columns} onMove={onMove} />
          </span>
        </p>
        <CardTitle className="text-sm leading-snug">{task.title}</CardTitle>
      </CardHeader>
      {task.assignees.length > 0 && (
        <CardContent className="px-4 pb-0">
          <AvatarGroup>
            {task.assignees.slice(0, 4).map(a => (
              <Avatar key={a.userId} size="sm" title={a.user.name}>
                <AvatarFallback className="text-[10px]">
                  {initials(a.user.name)}
                </AvatarFallback>
              </Avatar>
            ))}
          </AvatarGroup>
        </CardContent>
      )}
    </Card>
  );
}

function KanColumn({
  label, color, tasks, status, columns, onDragStart, onDrop, onMove,
}: {
  label: string;
  color: string;
  tasks: Task[];
  status: Status;
  columns: Column[];
  onDragStart: (task: Task) => void;
  onDrop: (toStatus: Status) => void;
  onMove: (task: Task, toStatus: Status) => void;
}) {
  const [isDragOver, setIsDragOver] = useState(false);

  return (
    <Card
      className={`rounded-2xl pt-2 flex flex-col min-w-0 transition-all ${isDragOver ? "ring-2 ring-primary/50 bg-primary/5" : ""}`}
      onDragOver={e => { e.preventDefault(); setIsDragOver(true); }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={() => { setIsDragOver(false); onDrop(status); }}
    >
      <CardHeader className="flex flex-row items-center gap-0 pl-2 shrink-0">
        <div className="flex items-center gap-0 min-w-0">
          <Dot size={46} color={color} className="shrink-0" />
          <CardTitle className="-ml-2 text-sm truncate">{label}</CardTitle>
          <span className="ml-1.5 text-xs text-muted-foreground shrink-0">({tasks.length})</span>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 px-2 py-3 min-h-16">
        {tasks.map(task => (
          <KanItem
            key={task.id}
            task={task}
            columns={columns}
            onDragStart={onDragStart}
            onMove={onMove}
          />
        ))}
        {tasks.length === 0 && (
          <p className="text-xs text-muted-foreground text-center py-4">No tickets</p>
        )}
      </CardContent>
    </Card>
  );
}

export function BoardClient({ tasks, columns }: {
  tasks: Task[];
  columns: Column[];
}) {
  const [grouped, setGrouped] = useState<Record<Status, Task[]>>(
    () => Object.fromEntries(
      columns.map(col => [col.status, tasks.filter(t => t.status === col.status)])
    ) as Record<Status, Task[]>
  );

  const draggedTask = useRef<Task | null>(null);

  function handleDragStart(task: Task) {
    draggedTask.current = task;
  }

  function handleDrop(toStatus: Status) {
    const task = draggedTask.current;
    draggedTask.current = null;
    if (task) moveTask(task, toStatus);
  }

  async function moveTask(task: Task, toStatus: Status) {
    if (task.status === toStatus) return;
    const fromStatus = task.status;

    setGrouped(prev => {
      const next = { ...prev };
      next[fromStatus] = prev[fromStatus].filter(t => t.id !== task.id);
      next[toStatus] = [...prev[toStatus], { ...task, status: toStatus }];
      return next;
    });

    const result = await runAction(updateTaskStatus(task.id, toStatus));
    if (!result.ok) {
      // Put the card back where it was.
      setGrouped(prev => {
        const next = { ...prev };
        next[toStatus] = prev[toStatus].filter(t => t.id !== task.id);
        next[fromStatus] = [...prev[fromStatus], task];
        return next;
      });
      window.alert(result.error);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-3 items-start sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
      {columns.map(col => (
        <KanColumn
          key={col.status}
          label={col.label}
          color={col.color}
          tasks={grouped[col.status]}
          status={col.status}
          columns={columns}
          onDragStart={handleDragStart}
          onDrop={handleDrop}
          onMove={moveTask}
        />
      ))}
    </div>
  );
}
