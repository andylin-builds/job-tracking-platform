import { prisma } from "@/lib/prisma";

export async function PATCH(
    request: Request,
    context: RouteContext<"/api/applications/[id]">
) {
    const { id } = await context.params;
    const applicationId = Number(id);
    const body = await request.json();
    const application = await prisma.jobApplication.update({
        where: { id: applicationId },
        data: { status: body.status }
    });


    return Response.json(application, { status: 200 });
}

export async function DELETE(
    _request: Request,
    context: RouteContext<"/api/applications/[id]">
) {
    const { id } = await context.params;
    await prisma.jobApplication.delete({
        where: { id: Number(id) }
    });

    return new Response(null, { status: 204 });
}
