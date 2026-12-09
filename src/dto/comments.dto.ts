import { z } from "zod"

export const createCommentsDto = z.object({
    body: z.string().trim().min(3, "Comment must be added")
})

export type CreateCommentsDTO = z.infer<typeof createCommentsDto>

export const updateCommentsDto = z.object({
    body: z.string().trim().min(2, "Comment must be added")
})

export type UpdateCommentsDTO = z.infer<typeof updateCommentsDto>