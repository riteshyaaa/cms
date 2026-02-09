import { Anvil, Chromium } from "lucide-react";
import Link from "next/link";

export default function Navbar() {
    const session = null; // Replace with actual session logic
  return (
     <div className="w-full flex justify-between items-center px-8 h-12">
      <Link href="/" className="flex gap-2">
        <Anvil /> <span className="font-extrabold">GeekCMS</span>
      </Link>
      {session ? (
        <UserModalComponent user={session?.user}/>
      ) : (
        <Link href="/sign-in">Sign in</Link>
      )}
    </div>
  );
}
