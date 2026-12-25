import { prisma } from "@/lib/prisma";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim().slice(0, 100);
  if (!q) return Response.json({ projects: [], tasks: [] });

  const [projects, tasks] = await Promise.all([
    prisma.project.findMany({
      where: {
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { slug: { contains: q, mode: "insensitive" } },
        ],
      },
      select: { slug: true, title: true, id: true },
      orderBy: { title: "asc" },
      take: 5,
    }),
    prisma.task.findMany({
      where: { title: { contains: q, mode: "insensitive" } },
      select: { id: true, title: true, projectId: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  return Response.json({ projects, tasks });
}
