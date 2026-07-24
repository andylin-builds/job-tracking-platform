import { prisma } from "@/lib/prisma";

export async function DELETE(
    _request: Request,
    context: RouteContext<"/api/applications/[id]/events/[eventId]">
) {
    const { id, eventId } = await context.params;
    const applicationId = Number(id);
    const eventID = Number(eventId);

    if (!Number.isSafeInteger(applicationId) || applicationId <= 0) {
        return Response.json({ error: "職缺 id 格式不正確" }, { status: 400 });
    }

    if (!Number.isSafeInteger(eventID) || eventID <= 0) {
        return Response.json({ error: "事件 id 格式不正確" }, { status: 400 });
    }

    const result = await prisma.applicationEvent.deleteMany({
        where: { id: eventID, applicationId }
    });
    if (result.count === 0) {
        return Response.json({ error: "查無資料" }, { status: 404 });
    }

    return new Response(null, { status: 204 });
}
