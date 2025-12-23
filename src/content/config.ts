import { defineCollection, z } from "astro:content";

// Definiere das Schema für die Dienstleistungs-Collection
const servicesCollection = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    description: z.string(),
    image: z.string().optional(),
    keywords: z.string(),
    city: z.string().default("Heilbronn"),
    category: z.enum(["category1", "category2", "category3"]),
    categoryName: z.string(),
    popular: z.boolean().default(false),
    new: z.boolean().default(false),
    specialist: z.boolean().default(false),
    premium: z.boolean().default(false),
    order: z.number().default(999),
    publishDate: z.date().optional(),
    updateDate: z.date().optional(),
  }),
});

// Exportiere die Collections
export const collections = {
  services: servicesCollection,
}; 