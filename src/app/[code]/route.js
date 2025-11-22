import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
    req,
    { params }
) {
    const { code } = await params;

    const link = await prisma.link.findUnique({
        where: { shortCode: code },
    });

    if (!link) {
        return NextResponse.json({ error: "Link not found" }, { status: 404 });
    }

    await prisma.link.update({
        where: { id: link.id },
        data: {
            clickCount: { increment: 1 },
            lastClickedAt: new Date(),
        },
    });

    return NextResponse.redirect(new URL(link.originalUrl), 302);
}
