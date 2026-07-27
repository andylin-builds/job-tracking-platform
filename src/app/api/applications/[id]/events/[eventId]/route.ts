import { apiErrorMessages } from "@/constants/application";
import { prisma } from "@/lib/prisma";

export async function DELETE(
    _request: Request,
    context: RouteContext<"/api/applications/[id]/events/[eventId]">
) {
    const { id, eventId } = await context.params;
    const applicationId = Number(id);
    const eventID = Number(eventId);

    if (!Number.isSafeInteger(applicationId) || applicationId <= 0) {
        return Response.json({ error: apiErrorMessages.invalidApplicationId }, { status: 400 });
    }

    if (!Number.isSafeInteger(eventID) || eventID <= 0) {
        return Response.json({ error: apiErrorMessages.invalidEventId }, { status: 400 });
    }

    const result = await prisma.applicationEvent.deleteMany({
        where: { id: eventID, applicationId }
    });
    if (result.count === 0) {
        return Response.json({ error: apiErrorMessages.notFound }, { status: 404 });
    }

    return new Response(null, { status: 204 });
}
