import { z } from "zod";

export const metricsEventSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("pageview"),
    page: z.enum(["home", "galeri"]),
  }),
  z.object({
    type: z.literal("clap"),
    itemId: z.number().int().positive(),
    delta: z.number().int().min(1).max(10),
  }),
  z.object({
    type: z.literal("item_view"),
    itemId: z.number().int().positive(),
  }),
  z.object({
    type: z.literal("service_click"),
    serviceId: z.number().int().positive(),
  }),
  z.object({
    type: z.literal("sifan_tour"),
  }),
]);

export type MetricsEventPayload = z.infer<typeof metricsEventSchema>;