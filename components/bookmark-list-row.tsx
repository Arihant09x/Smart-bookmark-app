"use client";

import { Bookmark } from "@/types";
import { Button } from "@/components/ui/button";
import { Trash2, Edit, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getTagColor } from "@/components/bookmark-card";
import { useState } from "react";
import { deleteBookmark, editBookmark } from "@/actions/bookmarks";
import { toast } from "sonner";
import { useFormStatus } from "react-dom";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface BookmarkListProps {
    bookmark: Bookmark;
}

export function BookmarkListRow({ bookmark }: BookmarkListProps) {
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
        <div className="flex items-center justify-between p-4 border rounded-lg bg-card hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-4 overflow-hidden">
                <img
                    src={`https://www.google.com/s2/favicons?domain=${new URL(bookmark.url).hostname}`}
                    alt="favicon"
                    className="w-8 h-8 rounded-sm bg-white p-1"
                />
                <div className="flex flex-col min-w-0">
                    <a
                        href={bookmark.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium hover:underline truncate"
                    >
                        {bookmark.title || bookmark.url}
                    </a>
                    <p className="text-sm text-muted-foreground truncate max-w-md">
                        {bookmark.description || bookmark.url}
                    </p>
                    {bookmark.tags && bookmark.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                            {bookmark.tags.slice(0, 3).map((tag) => (
                                <Badge key={tag} className={`text-[10px] px-1.5 py-0 border-0 hover:bg-opacity-80 font-medium ${getTagColor(tag)}`}>
                                    {tag}
                                </Badge>
                            ))}
                            {bookmark.tags.length > 3 && (
                                <span className="text-[10px] text-muted-foreground self-center">+{bookmark.tags.length - 3}</span>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="flex gap-2">
                <EditBookmarkDialog bookmark={bookmark} />
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                    <Trash2 className="w-4 h-4" />
                </Button>
            </div>
        </div>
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
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Edit className="w-4 h-4" />
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit Bookmark</DialogTitle>
                </DialogHeader>
                <form action={clientEditAction} className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label htmlFor="title">Title</Label>
                        <Input id="title" name="title" defaultValue={bookmark.title || ""} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="description">Description</Label>
                        <Input id="description" name="description" defaultValue={bookmark.description || ""} />
                    </div>
                    <DialogFooter>
                        <SaveButton />
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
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
