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

    return NextResponse.json(link);
}

export async function DELETE(
    req,
    { params }
) {
    const { code } = await params;
    try {
        await prisma.link.delete({
            where: { shortCode: code },
        });
        return NextResponse.json({ message: "Link deleted" });
    } catch (error) {
        return NextResponse.json({ error: "Link not found" }, { status: 404 });
    }
}
