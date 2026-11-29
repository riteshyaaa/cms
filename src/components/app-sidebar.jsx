import {
  Home,
  Inbox,
  NotebookPen,
  Pencil,
  Tag,
  Users,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import { auth } from "@/lib/auth";
import isAdmin from "@/utils/isAdmin";

// Application menu items
const items = [
  {
    title: "Home",
    url: "/",
    icon: Home,
  },
  {
    title: "Blogs",
    url: "/blogs",
    icon: Inbox,
  },
  {
    title: "Draft",
    url: "/draft",
    icon: Pencil,
  },
];

// Admin menu items
const adminItems = [
  {
    title: "All Posts",
    url: "/posts",
    icon: NotebookPen,
  },
  {
    title: "All Users",
    url: "/users",
    icon: Users,
  },
  {
    title: "Categories",
    url: "/categories",
    icon: Tag,
  },
];

export async function AppSidebar() {
  const session = await auth();
  const admin = isAdmin(session);

  return (
    <Sidebar>
      <SidebarContent>

        {/* Application Sidebar */}
        <SidebarGroup>
          <SidebarGroupLabel>
            Application
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton href={item.url}>
                    <item.icon />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Admin Sidebar */}
        {admin && (
          <SidebarGroup>
            <SidebarGroupLabel>
              Admin
            </SidebarGroupLabel>

            <SidebarGroupContent>
              <SidebarMenu>
                {adminItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

      </SidebarContent>
    </Sidebar>
  );
}
