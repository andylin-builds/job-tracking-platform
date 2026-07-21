import { prisma } from "@/lib/prisma";
import { createApplicationSchema } from "@/lib/validations/application";

export async function GET() {
    const application = await prisma.jobApplication.findMany();
    return Response.json(application);
}

export async function POST(request: Request) {
    const body = await request.json();
    const result = createApplicationSchema.safeParse(body);
    if (!result.success) {
        return Response.json({
            error: "輸入資料不正確",
            issues: result.error.issues,
        }, { status: 400 });
    }

    const { company, position, url, status } = result.data;
    const application = await prisma.jobApplication.create({
        data: {
            company,
            position,
            url,
            status,
            appliedAt: body.appliedAt ?? null,
            nextActionAt: body.nextActionAt ?? null,
            notes: body.notes ?? null,
        }
    });

    return Response.json(application, { status: 201 });
}
