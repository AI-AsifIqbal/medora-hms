import LoginForm from "@/components/forms/LoginForm";

export default function LoginPage() {
    return (
        <main className="relative flex min-h-[calc(100svh-4rem)] items-center justify-center overflow-hidden bg-muted/50 px-4 py-12">

            {/* Background decoration */}
            <div className="pointer-events-none absolute -left-32 -top-32 size-96 rounded-full bg-primary/5 blur-3xl" />

            <div className="pointer-events-none absolute -bottom-32 -right-32 size-96 rounded-full bg-blue-400/10 blur-3xl" />

            <div className="relative z-10 w-full max-w-md">
                <LoginForm />
            </div>

        </main>
    );
}
