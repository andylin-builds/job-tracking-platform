import { prisma } from "@/lib/prisma";
import { createApplicationEventSchema } from "@/lib/validations/applicationEvent";

export async function GET(
    _request: Request,
    context: RouteContext<"/api/applications/[id]/events">
) {
    // check id
    const { id } = await context.params;
    const applicationId = Number(id);

    if (!Number.isSafeInteger(applicationId) || applicationId <= 0) {
        return Response.json({ error: "職缺 id 格式不正確" }, { status: 400 });
    }
    const parentError = await checkParent(applicationId);
    if (parentError) {
        return parentError;
    }

    const applicationEvent = await prisma.applicationEvent.findMany({
        where: { applicationId },
        orderBy: { occurredAt: "desc", }
    });

    return Response.json(applicationEvent, { status: 200 });
}

export async function POST(
    request: Request,
    context: RouteContext<"/api/applications/[id]/events">
) {
    // check id
    const { id } = await context.params;
    const applicationId = Number(id);
    if (!Number.isSafeInteger(applicationId) || applicationId <= 0) {
        return Response.json({ error: "職缺 id 格式不正確" }, { status: 400 });
    }
    // zod check
    const body = await request.json();
    const result = createApplicationEventSchema.safeParse(body);

    if (!result.success) {
        return Response.json({ error: "資料輸入格式不正確", issues: result.error.issues }, { status: 400 });
    }
    const parentError = await checkParent(applicationId);
    if (parentError) {
        return parentError;
    }

    const { type, note } = result.data;
    const applicationEvent = await prisma.applicationEvent.create({
        data: {
            applicationId,
            type,
            note,
        }
    });
    return Response.json(applicationEvent, { status: 201 });
}

// check parent application
async function checkParent(applicationId: number): Promise<Response | null> {
    const application = await prisma.jobApplication.findUnique({
        where: { id: applicationId },
        select: { id: true },
    });
    if (!application) {
        return Response.json({ error: "查無資料" }, { status: 404 });
    }
    return null;
}
