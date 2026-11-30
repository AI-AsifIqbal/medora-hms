import { UserRole } from "@/models/User";
import { DefaultSession } from "next-auth";

declare module "next-auth" {
    interface User {
        role: UserRole
    }
    interface Session {
        user: {
            id: string
            role: UserRole
        } & DefaultSession["user"]
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        role?: UserRole;
    }
}