import { z } from "zod";

export const patientRegisterSchema = z.object({
    name: z
        .string()
        .trim()
        .min(3, "Name must contain at least 3 characters")
        .max(50, "Name cannot exceed 50 characters"),

    email: z
        .string()
        .trim()
        .toLowerCase()
        .email("Please enter a valid email address"),

    password: z
        .string()
        .min(8, "Password must contain at least 8 characters")
        .max(72, "Password cannot exceed 72 characters"),

    dob: z.coerce
        .date()
        .refine(
            (date) => date < new Date(),
            "Date of birth must be in the past"
        ),

    gender: z
        .enum([
            "MALE",
            "FEMALE",
            "OTHER",
            "UNDISCLOSED",
        ]),

    bloodGroup: z
        .enum([
            "O+",
            "O-",
            "A+",
            "A-",
            "B+",
            "B-",
            "AB+",
            "AB-",
            "UNKNOWN",
        ])
        .default("UNKNOWN"),

    phone: z
        .string()
        .trim()
        .regex(
            /^\+?[0-9\s-]{10,16}$/,
            "Please enter a valid phone number"
        ),

    address: z
        .string()
        .trim()
        .max(200, "Address cannot exceed 200 characters")
        .optional()
        .default(""),

    emergencyContact: z
        .object({
            name: z.string().trim().max(50).optional().default(""),
            phone: z.string().trim().max(16).optional().default(""),
            relationship: z.string().trim().max(30).optional().default("")
        })
        .optional()
        .default({
            name: "",
            phone: "",
            relationship: ""
        })
})

export type PatientRegisterInput = z.infer<typeof patientRegisterSchema>


export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address"),

  password: z
    .string()
    .min(1, "Password is required")
    .max(72, "Password is too long"),
});

export type LoginInput = z.infer<typeof loginSchema>;
