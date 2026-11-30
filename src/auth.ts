import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import z from "zod";
import connectDB from "./lib/mongodb";
import UserModel, { UserRole } from "./models/User";
import { comparePassword } from "./lib/password";

const loginSchema = z.object({
    email: z.string().trim().email(),
    password: z.string().min(1),
});

export const { handlers, signIn, signOut, auth } = NextAuth({
    providers: [
        Credentials({
            name: "Credentials",
            credentials: {
                email: {
                    label: "Email",
                    type: "email",
                    placeholder: "Enter your email"
                },
                password: {
                    label: "Password",
                    type: "password",
                    placeholder: "Enter your password",
                }
            },

            async authorize(credentials) {
                const validation = loginSchema.safeParse(credentials)

                if (!validation.success) {
                    return null
                }

                const { email, password } = validation.data
                await connectDB()

                const user = await UserModel.findOne({
                    email: email.toLowerCase()
                }).select("+password")

                if (!user || !user.isActive) {
                    return null
                }

                const isPasswordValid = await comparePassword(password, user.password)

                if (!isPasswordValid) {
                    return null
                }

                return {
                    id: user._id.toString(),
                    name: user.name,
                    email: user.email,
                    role: user.role,
                };
            }
        })
    ],

    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.role = user.role
            }
            return token
        },
        async session({ session, token }) {
            if (session.user && token.sub) {
                session.user.id = token.sub
                if (
                    typeof token.role === "string" &&
                    ["ADMIN", "DOCTOR", "RECEPTIONIST", "PATIENT"].includes(
                        token.role
                    )
                ) {
                    session.user.role = token.role as UserRole;
                }
            }
            return session
        }
    }
})