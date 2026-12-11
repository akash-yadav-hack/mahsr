import { z } from "zod";

export const APP_NAME = "MAHSR Connect";

export const UserRoleSchema = z.enum(["passenger", "staff", "admin"]);
export type UserRole = z.infer<typeof UserRoleSchema>;
