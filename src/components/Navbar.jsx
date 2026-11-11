import { Anvil, User } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { auth } from "@/lib/auth";
import Image from "next/image";
import Signout from "./signout";

export default async function Navbar() {
  const session = await auth();

  return (
    <div className="w-full flex justify-between items-center px-8 h-12">
      <Link href="/" className="flex gap-2 items-center">
        <Anvil className="size-10" /> <span className="font-extrabold">GeekCMS</span>
      </Link>
      {session ? <UserModalComponent user={session.user} /> : <Link href="/sign-in">Sign in</Link>}
    </div>
  );
}

function UserModalComponent({ user }) {
  return (
    <div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className={"border-none p-0"}>
            {user?.image ? (
              <Image
                src={user.image}
                width={40}
                height={40}
                className="rounded-full border border-[greenyellow]"
                alt="profile picture"
              />
            ) : (
              <span className="flex items-center justify-center w-10 h-10 rounded-full border border-[greenyellow] bg-zinc-800">
                <User className="size-5 text-gray-300" />
              </span>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Hi, {user?.name || "there"}</DropdownMenuLabel>
            <DropdownMenuItem asChild>
              <Link href="/dashboard" className="text-sm w-full">
                Dashboard
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/draft" className="text-sm w-full">
                Your drafts
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Signout />
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
