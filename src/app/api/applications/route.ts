import { apiErrorMessages } from "@/constants/application";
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
            error: apiErrorMessages.invalidInput,
            issues: result.error.issues,
        }, { status: 400 });
    }

    const { company, position, url, status, notes, appliedAt, nextActionAt } = result.data;
    const application = await prisma.jobApplication.create({
        data: {
            company,
            position,
            url,
            status,
            appliedAt,
            nextActionAt,
            notes,
        }
    });

    return Response.json(application, { status: 201 });
}
