import { prisma } from "@/lib/prisma";

export async function GET() {
    const application = await prisma.jobApplication.findMany();
    return Response.json(application);
}

export async function POST(request: Request) {
    const body = await request.json();
    const application = await prisma.jobApplication.create({
        data: {
            company: body.company,
            position: body.position,
            url: body.url ?? null,
            status: body.status ?? 'SAVED',
            appliedAt: body.appliedAt ?? null,
            nextActionAt: body.nextActionAt ?? null,
            notes: body.notes ?? null,
        }
    });

    return Response.json(application, { status: 201 });
}
