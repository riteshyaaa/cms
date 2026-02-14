"use client";
import { signOut } from "next-auth/react";

export default function Signout() {
    return (
        <div onClick={() => signOut({callbackUrl: "/sign-in"})} className="cursor-pointer">
            Signout
        </div>
    )
}