"use client";

import { createClient } from "@/lib/supabase/client";
import { Bookmark } from "@/types";
import { useEffect, useState, useOptimistic } from "react";
import { BookmarkCard } from "@/components/bookmark-card";
import { BookmarkListRow } from "@/components/bookmark-list-row";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { addBookmark } from "@/actions/bookmarks";
import { AnimatePresence, motion } from "framer-motion";
import { LayoutGrid, List as ListIcon, Loader2, Plus, Search, Video, MessageCircle, Globe } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface DashboardProps {
    initialBookmarks: Bookmark[];
    user: any;
}

export function Dashboard({ initialBookmarks, user }: DashboardProps) {
    const [view, setView] = useState<"grid" | "list">("grid");
    const [bookmarks, setBookmarks] = useState<Bookmark[]>(initialBookmarks);
    const [supabase] = useState(() => createClient());


    const [optimisticBookmarks, addOptimisticBookmark] = useOptimistic(
        bookmarks,
        (state, newBookmark: Bookmark) => [newBookmark, ...state]
    );

    const [url, setUrl] = useState("");
    const [isAdding, setIsAdding] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [filterType, setFilterType] = useState<string>("all");

    const TAGS = ['Development', 'Design', 'AI/ML', 'Business', 'Marketing', 'News', 'Video', 'Tools', 'Social', 'Gaming'];


    const getBookmarkType = (url: string) => {
        const lowerUrl = url.toLowerCase();
        if (lowerUrl.includes("youtube") || lowerUrl.includes("vimeo") || lowerUrl.includes("youtu.be")) return "video";
        if (lowerUrl.includes("twitter") || lowerUrl.includes("x.com") || lowerUrl.includes("linkedin") || lowerUrl.includes("instagram") || lowerUrl.includes("reddit")) return "social";
        return "website";
    };

    const filteredBookmarks = optimisticBookmarks.filter((b) => {
        const matchesSearch = b.title?.toLowerCase().includes(searchQuery.toLowerCase()) || b.url.toLowerCase().includes(searchQuery.toLowerCase());
        if (filterType.startsWith("tag:")) {
            const tag = filterType.replace("tag:", "");
            return matchesSearch && b.tags?.includes(tag);
        }
        const type = getBookmarkType(b.url);
        const matchesType = filterType === "all" || type === filterType;
        return matchesSearch && matchesType;
    });

    useEffect(() => {
        setBookmarks(initialBookmarks);
    }, [initialBookmarks]);

    useEffect(() => {
        const channel = supabase
            .channel("realtime_bookmarks")
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "bookmarks",
                },
                (payload) => {
                    console.log("Realtime payload:", payload);
                    if (payload.eventType === "INSERT") {
                        setBookmarks((prev) => [payload.new as Bookmark, ...prev]);
                    } else if (payload.eventType === "DELETE") {
                        setBookmarks((prev) =>
                            prev.filter((b) => b.id !== payload.old.id)
                        );
                    } else if (payload.eventType === "UPDATE") {
                        setBookmarks((prev) =>
                            prev.map((b) => (b.id === payload.new.id ? (payload.new as Bookmark) : b))
                        );
                    }
                }
            )
            .subscribe((status) => {
                console.log("Realtime status:", status);
            });

        return () => {
            supabase.removeChannel(channel);
        };
    }, [supabase, user.id]);

    const handleAddBookmark = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!url) return;

        setIsAdding(true);

        const formData = new FormData();
        formData.append("url", url);

        const result = await addBookmark(formData);

        if (result?.error) {
            toast.error(result.error);
        } else {
            toast.success("Bookmark added!");
            setUrl("");
            setIsModalOpen(false);
        }

        setIsAdding(false);
    };

    return (
        <div className="container mx-auto p-6 max-w-7xl">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div className="flex items-center gap-4">
                    {user.user_metadata?.avatar_url && (
                        <img
                            src={user.user_metadata.avatar_url}
                            alt={user.user_metadata?.full_name || "User"}
                            className="w-16 h-16 rounded-full border-2 border-primary"
                        />
                    )}
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Welcome, {user.user_metadata?.full_name || user.email?.split("@")[0]}
                        </h1>
                        <p className="text-muted-foreground">{user.email}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 bg-muted p-1 rounded-lg">
                    <Button
                        variant={view === "grid" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setView("grid")}
                        className="h-8"
                    >
                        <LayoutGrid className="w-4 h-4 mr-2" />
                        Grid
                    </Button>
                    <Button
                        variant={view === "list" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setView("list")}
                        className="h-8"
                    >
                        <ListIcon className="w-4 h-4 mr-2" />
                        List
                    </Button>
                </div>
            </div>


            <div className="flex flex-col md:flex-row gap-4 mb-8 bg-card border rounded-xl p-4 shadow-sm items-center">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search bookmarks..."
                        className="pl-9"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="w-full md:w-[200px]">
                    <Select value={filterType} onValueChange={(value: any) => setFilterType(value)}>
                        <SelectTrigger>
                            <SelectValue placeholder="Filter by type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                <div className="flex items-center gap-2"><LayoutGrid className="w-4 h-4" /> All Bookmarks</div>
                            </SelectItem>
                            <div className="p-1">
                                <p className="text-xs text-muted-foreground px-2 py-1 font-medium">By Type</p>
                            </div>
                            <SelectItem value="video">
                                <div className="flex items-center gap-2"><Video className="w-4 h-4" /> Videos (Detected)</div>
                            </SelectItem>
                            <SelectItem value="social">
                                <div className="flex items-center gap-2"><MessageCircle className="w-4 h-4" /> Social (Detected)</div>
                            </SelectItem>
                            <SelectItem value="website">
                                <div className="flex items-center gap-2"><Globe className="w-4 h-4" /> Websites</div>
                            </SelectItem>
                            <div className="p-1 border-t mt-1">
                                <p className="text-xs text-muted-foreground px-2 py-1 font-medium">By AI Tag</p>
                            </div>
                            {TAGS.map(tag => (
                                <SelectItem key={tag} value={`tag:${tag}`}>
                                    {tag}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <Button onClick={() => setIsModalOpen(true)} className="w-full md:w-auto">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Bookmark
                </Button>
            </div>


            <Modal title="Add New Bookmark" isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
                <form onSubmit={handleAddBookmark} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Website URL</label>
                        <Input
                            placeholder="https://example.com"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            disabled={isAdding}
                        />
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isAdding || !url}>
                            {isAdding ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Adding...
                                </>
                            ) : (
                                "Save Bookmark"
                            )}
                        </Button>
                    </div>
                </form>
            </Modal>

            {filteredBookmarks.length === 0 ? (
                <div className="text-center py-20 border-dashed border-2 rounded-xl">
                    <p className="text-muted-foreground">No bookmarks found.</p>
                </div>
            ) : (
                <motion.div layout className={view === "grid" ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" : "flex flex-col gap-4"}>
                    <AnimatePresence mode="popLayout">
                        {filteredBookmarks.map((bookmark) => (
                            <motion.div
                                layout
                                key={bookmark.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ duration: 0.2 }}
                            >
                                {view === "grid" ? (
                                    <BookmarkCard bookmark={bookmark} />
                                ) : (
                                    <BookmarkListRow bookmark={bookmark} />
                                )}
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </motion.div>
            )}
        </div>
    );
}

