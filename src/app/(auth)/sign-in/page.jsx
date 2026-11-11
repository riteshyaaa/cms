"use client";
import { Icons } from "@/components/Icons";
import { Anvil } from "lucide-react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function Signin() {
  const [mode, setMode] = useState("signin"); // "signin" | "register"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleGoogleSignIn() {
    try {
      setLoading(true);
      await signIn("google", { callbackUrl: "/dashboard" });
    } catch (error) {
      console.error("Error during Google Sign-In:", error);
      toast.error("Failed to sign in with Google. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCredentials(e) {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "register") {
        const res = await fetch("/api/register", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ name: name || undefined, email, password }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          toast.error(err.message || "Could not create account");
          return;
        }
        toast.success("Account created! Signing you in...");
      }

      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl: "/dashboard",
      });

      if (result?.error) {
        toast.error(
          mode === "register"
            ? "Account created, but sign-in failed. Try signing in."
            : "Invalid email or password",
        );
        setMode("signin");
        return;
      }
      router.push(result?.url || "/dashboard");
    } catch (error) {
      console.error("Error during email auth:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="w-full h-screen flex justify-center items-center p-2">
      <div className="w-full sm:w-1/2 md:w-1/3 lg:w-1/4 bg-gray-800/50 backdrop-blur-sm rounded-lg p-8 flex flex-col gap-4 justify-center items-center">
        <Anvil className="size-10" />
        <p className="text-sm font-bold text-gray-200 mb-2">
          {mode === "signin" ? "Welcome back" : "Start your journey with GeekCMS"}
        </p>
        <button
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="flex gap-2 items-center bg-gray-400/50 hover:bg-gray-400/40 transition-all duration-200 rounded-lg text-lg font-bold px-8 py-1 cursor-pointer disabled:opacity-50"
        >
          <Icons.GoogleIcon className="size-8" /> {loading ? "Loading..." : "Sign in with Google"}
        </button>

        <div className="flex items-center gap-2 w-full">
          <div className="h-px bg-gray-700 flex-1" />
          <span className="text-xs text-gray-500">or</span>
          <div className="h-px bg-gray-700 flex-1" />
        </div>

        <form onSubmit={handleCredentials} className="flex flex-col gap-2 w-full">
          {mode === "register" && (
            <input
              type="text"
              placeholder="Name (optional)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-zinc-800 rounded px-3 py-2 text-sm outline-none focus:ring-1 ring-gray-600"
              autoComplete="name"
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="bg-zinc-800 rounded px-3 py-2 text-sm outline-none focus:ring-1 ring-gray-600"
            autoComplete="email"
          />
          <input
            type="password"
            placeholder={mode === "register" ? "Password (min 8 characters)" : "Password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={mode === "register" ? 8 : 1}
            className="bg-zinc-800 rounded px-3 py-2 text-sm outline-none focus:ring-1 ring-gray-600"
            autoComplete={mode === "register" ? "new-password" : "current-password"}
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-gray-200 hover:bg-gray-300 transition-all text-black font-bold px-4 py-2 rounded text-sm disabled:opacity-50"
          >
            {loading
              ? "Please wait..."
              : mode === "signin"
                ? "Sign in with Email"
                : "Create account"}
          </button>
        </form>

        <button
          onClick={() => setMode(mode === "signin" ? "register" : "signin")}
          className="text-xs text-gray-400 hover:text-gray-200 transition-colors"
        >
          {mode === "signin" ? "No account yet? Create one" : "Already have an account? Sign in"}
        </button>
      </div>
    </section>
  );
}
