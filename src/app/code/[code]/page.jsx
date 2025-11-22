"use client";

import useSWR from "swr";
import { ArrowLeft, Calendar, MousePointer, Link as LinkIcon } from "lucide-react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { BASE_URL } from "@/lib/config";

const fetcher = (url) => fetch(`${BASE_URL}${url}`).then((res) => {
    if (!res.ok) throw new Error("Failed to fetch");
    return res.json();
});

export default function StatsPage() {
    const params = useParams();
    const code = params.code;
    const { data: link, error, isLoading } = useSWR(code ? `/api/links/${code}` : null, fetcher);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-gray-500">Loading stats...</div>
            </div>
        );
    }

    if (error || !link) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Link Not Found</h1>
                <p className="text-gray-600 mb-6">The link you are looking for does not exist.</p>
                <Link
                    href="/"
                    className="flex items-center gap-2 text-blue-600 hover:underline"
                >
                    <ArrowLeft size={16} /> Back to Dashboard
                </Link>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-2xl mx-auto">
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-900 mb-8 transition"
                >
                    <ArrowLeft size={16} /> Back to Dashboard
                </Link>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-8 border-b border-gray-100 bg-gray-50/50">
                        <div className="flex items-center gap-3 mb-2">
                            <span className="bg-blue-100 text-blue-700 py-1 px-3 rounded-full text-sm font-medium">
                                /{link.shortCode}
                            </span>
                            <span className="text-gray-400 text-sm">
                                Created {new Date(link.createdAt).toLocaleDateString()}
                            </span>
                        </div>
                        <h1 className="text-3xl font-bold text-gray-900 break-all">
                            {link.originalUrl}
                        </h1>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-100">
                        <div className="p-8 flex flex-col items-center text-center">
                            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4">
                                <MousePointer size={24} />
                            </div>
                            <div className="text-3xl font-bold text-gray-900 mb-1">
                                {link.clickCount}
                            </div>
                            <div className="text-sm text-gray-500 font-medium uppercase tracking-wide">
                                Total Clicks
                            </div>
                        </div>

                        <div className="p-8 flex flex-col items-center text-center">
                            <div className="w-12 h-12 bg-green-50 text-green-600 rounded-full flex items-center justify-center mb-4">
                                <Calendar size={24} />
                            </div>
                            <div className="text-lg font-semibold text-gray-900 mb-1 h-9 flex items-center">
                                {link.lastClickedAt
                                    ? new Date(link.lastClickedAt).toLocaleDateString()
                                    : "Never"}
                            </div>
                            <div className="text-sm text-gray-500 font-medium uppercase tracking-wide">
                                Last Clicked
                            </div>
                        </div>

                        <div className="p-8 flex flex-col items-center text-center">
                            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center mb-4">
                                <LinkIcon size={24} />
                            </div>
                            <div className="text-lg font-semibold text-gray-900 mb-1 h-9 flex items-center">
                                Active
                            </div>
                            <div className="text-sm text-gray-500 font-medium uppercase tracking-wide">
                                Status
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
