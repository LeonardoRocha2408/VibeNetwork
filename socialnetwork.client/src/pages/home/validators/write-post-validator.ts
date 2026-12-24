import z from "zod";

export const writePostSchema = z
    .object({
        content: z.string().min(1, "Post content cannot be empty").max(255, "Post has must have 255 max characters"),
        visibility: z.number("This value is not a valid visibility"),
        media: z
            .instanceof(FileList)
            .optional()
            .refine((files) => !files || files.length === 0 || files[0].type.startsWith("image/"), "File needs to be an image"),
    })

export type WritePostData = z.infer<typeof writePostSchema>;