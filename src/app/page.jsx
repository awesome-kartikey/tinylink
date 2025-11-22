"use client";

import { useState } from "react";
import useSWR from "swr";
import { Copy, Trash2, ExternalLink, Check, Search, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { BASE_URL } from "@/lib/config";

const fetcher = (url) => fetch(`${BASE_URL}${url}`).then((res) => res.json());

export default function Home() {
    const { data: links, error, mutate } = useSWR("/api/links", fetcher);
    const [url, setUrl] = useState("");
    const [shortCode, setShortCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState(null);
    const [search, setSearch] = useState("");
    const [copied, setCopied] = useState(null);
    const [sortField, setSortField] = useState(null);
    const [sortDirection, setSortDirection] = useState("desc");
    const [newlyCreatedLink, setNewlyCreatedLink] = useState(null);
    const [copiedNewLink, setCopiedNewLink] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMsg(null);

        if (shortCode && !/^[A-Za-z0-9]{6,8}$/.test(shortCode)) {
            setMsg({ type: "error", text: "Only alphanumeric allowed (6-8 chars)" });
            setLoading(false);
            return;
        }

        try {
            const res = await fetch(`${BASE_URL}/api/links`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url, shortCode: shortCode || undefined }),
            });

            const data = await res.json();

            if (!res.ok) {
                if (res.status === 409) {
                    throw new Error("That code is already taken.");
                }
                throw new Error(data.error || "Something went wrong");
            }

            setMsg({ type: "success", text: "Link created successfully!" });
            setNewlyCreatedLink({ shortCode: data.shortCode, originalUrl: url });
            setCopiedNewLink(false);
            setUrl("");
            setShortCode("");
            mutate();
        } catch (err) {
            setMsg({ type: "error", text: err.message });
            setNewlyCreatedLink(null);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (code) => {
        if (!confirm("Are you sure you want to delete this link?")) return;

        try {
            await fetch(`${BASE_URL}/api/links/${code}`, { method: "DELETE" });
            mutate();
        } catch (err) {
            console.error("Failed to delete", err);
        }
    };

    const copyToClipboard = (code) => {
        const fullUrl = `${BASE_URL || window.location.origin}/${code}`;
        navigator.clipboard.writeText(fullUrl);
        setCopied(code);
        setTimeout(() => setCopied(null), 2000);
    };

    const handleSort = (field) => {
        if (sortField === field) {
            setSortDirection(sortDirection === "asc" ? "desc" : "asc");
        } else {
            setSortField(field);
            setSortDirection("desc");
        }
    };

    const getSortIcon = (field) => {
        if (sortField !== field) {
            return <ArrowUpDown size={14} className="opacity-30" />;
        }
        return sortDirection === "asc" ? <ArrowUp size={14} /> : <ArrowDown size={14} />;
    };

    const filteredLinks = links
        ?.filter((link) =>
            link.shortCode.toLowerCase().includes(search.toLowerCase()) ||
            link.originalUrl.toLowerCase().includes(search.toLowerCase())
        )
        .sort((a, b) => {
            if (!sortField) return 0;

            let aVal, bVal;
            if (sortField === "clicks") {
                aVal = a.clickCount;
                bVal = b.clickCount;
            } else if (sortField === "lastClicked") {
                aVal = a.lastClickedAt ? new Date(a.lastClickedAt).getTime() : 0;
                bVal = b.lastClickedAt ? new Date(b.lastClickedAt).getTime() : 0;
            } else if (sortField === "created") {
                aVal = new Date(a.createdAt).getTime();
                bVal = new Date(b.createdAt).getTime();
            }

            if (sortDirection === "asc") {
                return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
            } else {
                return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
            }
        });

    return (
        <main className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">TinyLink</h1>

                <div className="bg-white p-6 rounded-lg shadow-sm mb-8 border border-gray-100">
                    <h2 className="text-xl font-semibold mb-4">Create New Link</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Destination URL
                            </label>
                            <input
                                type="url"
                                required
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                                placeholder="https://example.com"
                                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Custom Short Code (Optional)
                            </label>
                            <input
                                type="text"
                                value={shortCode}
                                onChange={(e) => setShortCode(e.target.value)}
                                placeholder="e.g. mylink (6-8 chars)"
                                pattern="[A-Za-z0-9]{6,8}"
                                title="6-8 alphanumeric characters"
                                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                Leave empty for a random code.
                            </p>
                        </div>

                        {msg && (
                            <div
                                className={`p-3 rounded-md text-sm ${msg.type === "error"
                                    ? "bg-red-50 text-red-700"
                                    : "bg-green-50 text-green-700"
                                    }`}
                            >
                                {msg.text}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-black text-white py-2 px-4 rounded-md hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? "Creating..." : "Create Link"}
                        </button>
                    </form>
                </div>

                {newlyCreatedLink && (
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg shadow-sm mb-8 border border-blue-200">
                        <div className="flex items-center justify-between gap-4 flex-col sm:flex-row">
                            <div className="flex-1 w-full">
                                <p className="text-sm font-medium text-gray-600 mb-2">🎉 Your new short link is ready!</p>
                                <div className="flex items-center gap-2 bg-white p-3 rounded-md border border-blue-300">
                                    <ExternalLink size={18} className="text-blue-600 flex-shrink-0" />
                                    <a
                                        href={`${BASE_URL || window.location.origin}/${newlyCreatedLink.shortCode}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-blue-600 font-semibold hover:underline truncate flex-1"
                                    >
                                        {BASE_URL || window.location.origin}/{newlyCreatedLink.shortCode}
                                    </a>
                                </div>
                                <p className="text-xs text-gray-500 mt-2">
                                    Redirects to: <span className="font-medium truncate inline-block max-w-xs align-bottom" title={newlyCreatedLink.originalUrl}>{newlyCreatedLink.originalUrl}</span>
                                </p>
                            </div>
                            <button
                                onClick={() => {
                                    const fullUrl = `${BASE_URL || window.location.origin}/${newlyCreatedLink.shortCode}`;
                                    navigator.clipboard.writeText(fullUrl);
                                    setCopiedNewLink(true);
                                    setTimeout(() => setCopiedNewLink(false), 2000);
                                }}
                                className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition flex items-center gap-2 font-medium whitespace-nowrap"
                            >
                                {copiedNewLink ? (
                                    <>
                                        <Check size={18} />
                                        Copied!
                                    </>
                                ) : (
                                    <>
                                        <Copy size={18} />
                                        Copy Link
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                )}

                <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                        <h2 className="text-xl font-semibold">Your Links</h2>
                        <div className="relative w-full sm:w-64">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                            <input
                                type="text"
                                placeholder="Search by code or URL..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="p-4 font-medium">Short Link</th>
                                    <th className="p-4 font-medium">Original URL</th>
                                    <th
                                        className="p-4 font-medium text-center cursor-pointer hover:bg-gray-100 transition select-none"
                                        onClick={() => handleSort("clicks")}
                                        title="Click to sort by clicks"
                                    >
                                        <div className="flex items-center justify-center gap-1">
                                            Clicks
                                            {getSortIcon("clicks")}
                                        </div>
                                    </th>
                                    <th
                                        className="p-4 font-medium cursor-pointer hover:bg-gray-100 transition select-none"
                                        onClick={() => handleSort("lastClicked")}
                                        title="Click to sort by last clicked date"
                                    >
                                        <div className="flex items-center gap-1">
                                            Last Clicked
                                            {getSortIcon("lastClicked")}
                                        </div>
                                    </th>
                                    <th
                                        className="p-4 font-medium cursor-pointer hover:bg-gray-100 transition select-none"
                                        onClick={() => handleSort("created")}
                                        title="Click to sort by creation date"
                                    >
                                        <div className="flex items-center gap-1">
                                            Created
                                            {getSortIcon("created")}
                                        </div>
                                    </th>
                                    <th className="p-4 font-medium text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {!links ? (
                                    <tr>
                                        <td colSpan={5} className="p-4 text-center text-gray-500">
                                            Loading...
                                        </td>
                                    </tr>
                                ) : filteredLinks.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="p-4 text-center text-gray-500">
                                            No links found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredLinks.map((link) => (
                                        <tr key={link.id} className="hover:bg-gray-50 transition">
                                            <td className="p-4 font-medium text-blue-600">
                                                <a
                                                    href={`/${link.shortCode}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="hover:underline flex items-center gap-1"
                                                >
                                                    /{link.shortCode}
                                                    <ExternalLink size={14} />
                                                </a>
                                            </td>
                                            <td className="p-4 max-w-xs truncate text-gray-600 block" title={link.originalUrl}>
                                                {link.originalUrl}
                                            </td>
                                            <td className="p-4 text-center font-semibold">
                                                {link.clickCount}
                                            </td>
                                            <td className="p-4 text-gray-500 text-sm">
                                                {link.lastClickedAt ? new Date(link.lastClickedAt).toLocaleString() : "-"}
                                            </td>
                                            <td className="p-4 text-gray-500">
                                                {new Date(link.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="p-4 text-right space-x-2">
                                                <button
                                                    onClick={() => copyToClipboard(link.shortCode)}
                                                    className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition"
                                                    title="Copy Link"
                                                >
                                                    {copied === link.shortCode ? <Check size={18} className="text-green-600" /> : <Copy size={18} />}
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(link.shortCode)}
                                                    className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full transition"
                                                    title="Delete Link"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                                <a
                                                    href={`/code/${link.shortCode}`}
                                                    className="inline-block p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full transition"
                                                    title="View Stats"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-bar-chart-2"><line x1="18" x2="18" y1="20" y2="10" /><line x1="12" x2="12" y1="20" y2="4" /><line x1="6" x2="6" y1="20" y2="14" /></svg>
                                                </a>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </main>
    );
}
