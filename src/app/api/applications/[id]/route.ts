import { prisma } from "@/lib/prisma";
import { updateApplicationSchema } from "@/lib/validations/application";
import { Prisma } from "../../../../../generated/prisma/client";
import { eventTypeByStatus } from "@/types/JobApplication";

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
    const result = updateApplicationSchema.safeParse(body);
    if (!result.success) {
        return Response.json({
            error: "輸入資訊不正確",
            issues: result.error.issues,
        }, { status: 400 });
    }


    try {
        const application = await prisma.$transaction(async (tx) => {
            const currentApplication = await tx.jobApplication.findUnique({
                where: { id: applicationId },
            });

            if (!currentApplication) {
                throw new Error("APPLICATION_NOT_FOUND");
            }

            const updatedApplication = await tx.jobApplication.update({
                where: { id: applicationId },
                data: result.data
            });

            const newStatus = result.data.status;
            if (newStatus && currentApplication.status !== newStatus) {
                const eventType = eventTypeByStatus[newStatus];

                if (eventType) {
                    await tx.applicationEvent.create({
                        data: {
                            applicationId,
                            type: eventType
                        }
                    });
                }
            }

            return updatedApplication;
        });

        return Response.json(application, { status: 200 });

    } catch (error) {
        if (error instanceof Error && error.message === "APPLICATION_NOT_FOUND") {
            return Response.json({ error: "查無資料" }, { status: 404 });
        }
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
