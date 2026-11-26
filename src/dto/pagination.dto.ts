import z from "zod";


export const paginationDto = z.object({
    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(50).default(50)
})

export type PaginationDto = z.infer<typeof paginationDto>