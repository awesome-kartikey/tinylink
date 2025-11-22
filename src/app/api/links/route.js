import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { customAlphabet } from "nanoid";

const nanoid = customAlphabet(
    "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
    6
);

export async function GET() {
    const links = await prisma.link.findMany({
        orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(links);
}

export async function POST(req) {
    try {
        const body = await req.json();
        const { url, shortCode } = body;

        if (!url) {
            return NextResponse.json({ error: "URL is required" }, { status: 400 });
        }

        try {
            const parsedUrl = new URL(url);
            if (!["http:", "https:"].includes(parsedUrl.protocol)) {
                return NextResponse.json({ error: "Invalid protocol" }, { status: 400 });
            }
        } catch (e) {
            return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
        }

        let code = shortCode;

        if (code) {
            if (!/^[A-Za-z0-9]{6,8}$/.test(code)) {
                return NextResponse.json(
                    { error: "Invalid short code format" },
                    { status: 400 }
                );
            }
            try {
                const existing = await prisma.link.findUnique({
                    where: { shortCode: code },
                });
                if (existing) {
                    return NextResponse.json(
                        { error: "Short code already taken" },
                        { status: 409 }
                    );
                }
            } catch (error) {
                // Continue
            }
        } else {
            code = nanoid();
            let isUnique = false;
            while (!isUnique) {
                const existing = await prisma.link.findUnique({
                    where: { shortCode: code },
                });
                if (!existing) isUnique = true;
                else code = nanoid();
            }
        }

        try {
            const link = await prisma.link.create({
                data: {
                    originalUrl: url,
                    shortCode: code,
                },
            });
            return NextResponse.json(link, { status: 201 });
        } catch (error) {
            if (error.code === 'P2002') {
                return NextResponse.json(
                    { error: "Short code already taken" },
                    { status: 409 }
                );
            }
            throw error;
        }

    } catch (error) {
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}
