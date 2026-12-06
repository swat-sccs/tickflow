import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const projects = await prisma.project.findMany({
    select: { id: true, title: true },
    orderBy: { id: "asc" },
  });

  return Response.json(projects);
}