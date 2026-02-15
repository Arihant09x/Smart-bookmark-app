"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import * as cheerio from "cheerio";
import { getAutoTags } from "./ai-tagging";

const bookmarkSchema = z.object({
    url: z.string().url("Please enter a valid URL"),
});

export async function addBookmark(formData: FormData) {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        return { error: "Unauthorized" };
    }

    const url = formData.get("url") as string;
    const result = bookmarkSchema.safeParse({ url });

    if (!result.success) {
        return { error: result.error.issues[0].message };
    }

    let title = url;
    let description = "";
    let image_url = "";

    try {
        const response = await fetch(url);
        const html = await response.text();
        const $ = cheerio.load(html);

        title =
            $('meta[property="og:title"]').attr("content") ||
            $("title").text() ||
            url;
        description =
            $('meta[property="og:description"]').attr("content") ||
            $('meta[name="description"]').attr("content") ||
            "";
        image_url =
            $('meta[property="og:image"]').attr("content") ||
            $('meta[name="twitter:image"]').attr("content") ||
            "";
    } catch (error) {
        console.error("Error scraping metadata:", error);
    }



    const tags = await getAutoTags(url, title, description);

    const { error } = await supabase.from("bookmarks").insert({
        url,
        title,
        description,
        image_url,
        tags,
        user_id: user.id,
    });

    if (error) {
        return { error: error.message };
    }

    revalidatePath("/");
    return { success: true };
}

export async function deleteBookmark(id: string) {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        return { error: "Unauthorized" };
    }

    const { error } = await supabase
        .from("bookmarks")
        .delete()
        .match({ id, user_id: user.id });

    if (error) {
        return { error: error.message };
    }

    revalidatePath("/");
    return { success: true };
}

export async function editBookmark(id: string, formData: FormData) {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        return { error: "Unauthorized" };
    }

    const title = formData.get("title") as string;
    const description = formData.get("description") as string;


    const { error } = await supabase
        .from("bookmarks")
        .update({ title, description })
        .match({ id, user_id: user.id });

    if (error) {
        return { error: error.message };
    }

    revalidatePath("/");
    return { success: true };
}
