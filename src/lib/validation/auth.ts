import { z } from "zod";

const email = z.string().trim().email("Enter a valid email");
const password = z.string().min(8, "At least 8 characters").max(72);

export const loginSchema = z.object({ email, password: z.string().min(1, "Required") });
export const registerSchema = z.object({ email, password });
export const resetSchema = z.object({ email });
