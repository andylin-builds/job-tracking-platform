import { prisma } from "@/lib/prisma";
import { updateApplicationStatusSchema } from "@/lib/validations/application";
import { Prisma } from "../../../../../generated/prisma/client";

export async function GET(
    _request: Request,
    context: RouteContext<"/api/applications/[id]">
) {
    const { id } = await context.params;
    const applicationId = Number(id);

    if (!Number.isSafeInteger(applicationId) || applicationId <= 0) {
        return Response.json({ error: "職缺 id 格式不正確" }, { status: 400 });
    }
    const application = await prisma.jobApplication.findUnique({ where: { id: applicationId } });

    if (!application) {
        return Response.json(null, { status: 404 });
    }
    return Response.json(application, { status: 200 });
}

export async function PATCH(
    request: Request,
    context: RouteContext<"/api/applications/[id]">
) {
    const { id } = await context.params;
    const applicationId = Number(id);

    if (!Number.isSafeInteger(applicationId) || applicationId <= 0) {
        return Response.json({ error: "職缺 id 格式不正確" }, { status: 400 });
    }

    const body = await request.json();
    const result = updateApplicationStatusSchema.safeParse(body);
    if (!result.success) {
        return Response.json({
            error: "輸入資料不正確",
            issues: result.error.issues,
        }, { status: 400 });
    }

    try {
        const application = await prisma.jobApplication.update({
            where: { id: applicationId },
            data: { status: result.data.status }
        });
        return Response.json(application, { status: 200 });

    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            return Response.json({ error: "查無資料" }, { status: 404 });
        }
        throw error;
    }
}

export async function DELETE(
    _request: Request,
    context: RouteContext<"/api/applications/[id]">
) {
    const { id } = await context.params;
    const applicationId = Number(id);

    if (!Number.isSafeInteger(applicationId) || applicationId <= 0) {
        return Response.json({ error: "職缺 id 格式不正確" }, { status: 400 });
    }

    try {
        await prisma.jobApplication.delete({
            where: { id: applicationId }
        });

        return new Response(null, { status: 204 });
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            return Response.json({ error: "查無資料" }, { status: 404 });
        }
        throw error;
    }
}
