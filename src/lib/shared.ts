import { z } from "zod";

export const APP_NAME = "AeroTrack";

export const UserRoleSchema = z.enum(["passenger", "staff", "admin"]);
export type UserRole = z.infer<typeof UserRoleSchema>;