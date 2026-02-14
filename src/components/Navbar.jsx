import { Anvil } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getAuthsession } from "@/lib/auth";
import Image from "next/image";
import Signout from "./signout";

export default async function Navbar() {
  const session= await getAuthsession();
  
  

  const tempUser = { name: "John Doe", email: "john@example.com" };
  return (
    <div className="w-full flex justify-between items-center px-8 h-12">
      <Link href="/" className="flex gap-2 items-center">
        <Anvil className="size-10" /> <span className="font-extrabold">GeekCMS</span>
      </Link>
      {session ? (
        <UserModalComponent user={session.user} />
      ) : (
        <Link href="/sign-in">Sign in</Link>
      )}
    </div>
  );
}

function UserModalComponent({ user }) {
  return (
    <div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className={"border-none p-0"}>
            <Image src={user?.image} width={40} height={40} className="rounded-full border border-[greenyellow]" alt="profile picture" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Hi, {user.name}</DropdownMenuLabel>
            <DropdownMenuItem>
              <Link href={`/profile/${user.name}`} className="text-sm">
                Go to profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem>Billing</DropdownMenuItem>
            <DropdownMenuItem>
              <Signout />
            </DropdownMenuItem>
          </DropdownMenuGroup>
        
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
