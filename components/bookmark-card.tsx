"use client";

import { Bookmark } from "@/types";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, ExternalLink, Edit } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { deleteBookmark } from "@/actions/bookmarks";
import { toast } from "sonner";
import { useFormStatus } from "react-dom";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { editBookmark } from "@/actions/bookmarks";
import { Badge } from "@/components/ui/badge";

interface BookmarkCardProps {
    bookmark: Bookmark;
}

export const getTagColor = (tag: string) => {
    switch (tag) {
        case 'Development': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
        case 'Design': return 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300';
        case 'AI/ML': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300';
        case 'Business': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300';
        case 'Marketing': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300';
        case 'News': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
        case 'Video': return 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300';
        case 'Tools': return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300';
        case 'Social': return 'bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-300';
        case 'Gaming': return 'bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-300';
        default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
};

export function BookmarkCard({ bookmark }: BookmarkCardProps) {
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        setIsDeleting(true);
        const result = await deleteBookmark(bookmark.id);
        if (result?.error) {
            toast.error(result.error);
            setIsDeleting(false);
        } else {
            toast.success("Bookmark deleted");
        }
    };

    return (
        <Card className="overflow-hidden flex flex-col h-full hover:shadow-md transition-shadow">
            <div className="relative h-48 w-full bg-muted">
                {bookmark.image_url ? (
                    <Image
                        src={bookmark.image_url}
                        alt={bookmark.title || bookmark.url}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                        No Image
                    </div>
                )}
            </div>
            <CardHeader className="p-4 pb-2">
                <h3 className="font-semibold text-lg line-clamp-1" title={bookmark.title || ""}>
                    {bookmark.title || bookmark.url}
                </h3>
                <p className="text-sm text-muted-foreground line-clamp-2 h-10" title={bookmark.description || ""}>
                    {bookmark.description}
                </p>
                {bookmark.tags && bookmark.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                        {bookmark.tags.map((tag) => (
                            <Badge key={tag} className={`text-[10px] px-1.5 py-0.5 border-0 hover:bg-opacity-80 font-medium ${getTagColor(tag)}`}>
                                {tag}
                            </Badge>
                        ))}
                    </div>
                )}
            </CardHeader>
            <CardFooter className="p-4 pt-auto mt-auto flex justify-between items-center gap-2">
                <a
                    href={bookmark.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-muted-foreground hover:underline flex items-center gap-1 truncate max-w-[120px]"
                >
                    <img
                        src={`https://www.google.com/s2/favicons?domain=${new URL(bookmark.url).hostname}`}
                        alt="favicon"
                        className="w-4 h-4"
                    />
                    {new URL(bookmark.url).hostname}
                </a>
                <div className="flex gap-1">
                    <EditBookmarkDialog bookmark={bookmark} />
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={handleDelete}
                        disabled={isDeleting}
                        className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10 hover:text-red-400 cursor-pointer"
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" asChild className="h-8 w-8 hover:text-blue-400 cursor-pointer">
                        <a href={bookmark.url} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="w-4 h-4" />
                        </a>
                    </Button>
                </div>
            </CardFooter>
        </Card>
    );
}

function EditBookmarkDialog({ bookmark }: { bookmark: Bookmark }) {
    const [open, setOpen] = useState(false);

    async function clientEditAction(formData: FormData) {
        const result = await editBookmark(bookmark.id, formData);
        if (result?.error) {
            toast.error(result.error);
        } else {
            toast.success("Bookmark updated");
            setOpen(false);
        }
    }

    return (
        <>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setOpen(true)}>
                <Edit className="w-4 h-4 hover:text-green-400 cursor-pointer" />
            </Button>

            <Modal isOpen={open} onClose={() => setOpen(false)} title="Edit Bookmark">
                <form action={clientEditAction} className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label htmlFor="title">Title</Label>
                        <Input id="title" name="title" defaultValue={bookmark.title || ""} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="description">Description</Label>
                        <Input id="description" name="description" defaultValue={bookmark.description || ""} />
                    </div>
                    <div className="flex justify-end pt-4">
                        <SaveButton />
                    </div>
                </form>
            </Modal>
        </>
    )
}

function SaveButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending ? "Saving..." : "Save Changes"}
        </Button>
    )
}
