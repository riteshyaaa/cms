import { Anvil, Chromium } from "lucide-react";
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

export default function Navbar() {
  const isAuth = true; // Replace with actual session logic
  const tempUser = { name: "John Doe", email: "john@example.com" };
  return (
    <div className="w-full flex justify-between items-center px-8 h-12">
      <Link href="/" className="flex gap-2 items-center">
        <Anvil className="size-10" /> <span className="font-extrabold">GeekCMS</span>
      </Link>
      {isAuth ? (
        <UserModalComponent user={tempUser} />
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
          <Button variant="outline">Profile</Button>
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
          </DropdownMenuGroup>
          <DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Team</DropdownMenuItem>
            <DropdownMenuItem>Subscription</DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
