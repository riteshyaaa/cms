"use client"
import { Icons } from "@/components/Icons";
import { Anvil } from "lucide-react";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { toast } from "sonner";

export default function Signin() {
    const[loading, setLoading] = useState(false);
    function handleGoogleSignIn() {
        // Implement Google Sign-In logic here
        try {
            setLoading(true);
            signIn("google") // This will redirect the user to the Google Sign-In page

        } catch (error) {
            console.error("Error during Google Sign-In:", error);
            toast("Failed to sign in with Google. Please try again.", {
                type: "error",
            });
            
        }
        finally {
            setLoading(false);
        }
        // console.log("Google Sign-In clicked")
    }
  return (
    <section className="w-full h-screen flex justify-center items-center  p-2 ">
      <div className="w-full sm:w-1/2 md:w-1/3 lg:w-1/4 bg-gray-800/50 backdrop-blur-sm rounded-lg p-8 flex flex-col gap-4 justify-center items-center">
        <Anvil className="size-10" />
        <p className="text-sm font-bold text-gray-200 mb-4">
          Start your journey with geekcms{" "}
        </p>
        <button onClick={handleGoogleSignIn} className="flex gap-2 items-center bg-gray-400/50 hover:bg-gray-400/40 transition-all duration-200  rounded-lg text-lg font-bold px-8 py-1  cursor-pointer">
          <Icons.GoogleIcon className="size-10" /> {loading ? "loading..." : "Sign in with Google"}
        </button>
      </div>
    </section>
  );
}
