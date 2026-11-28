import { Poppins } from "next/font/google";
import "./globals.css";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import Navbar from "@/components/Navbar";
import AuthProvider from "@/provider/authprovider";
import { siteUrl } from "@/lib/site";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { headers } from "next/headers";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
});

export const metadata = {
  title: {
    default: "GeekCMS — Manage your content with ease",
    template: "%s | GeekCMS",
  },
  description:
    "Streamline your content workflow, publish with confidence. A simple CMS backed by Next.js, MongoDB, and Cloudinary.",
  applicationName: "GeekCMS",
  metadataBase: new URL(siteUrl()),
  openGraph: {
    type: "website",
    siteName: "GeekCMS",
    title: "GeekCMS — Manage your content with ease",
    description: "Streamline your content workflow, publish with confidence.",
  },
  twitter: {
    card: "summary_large_image",
    title: "GeekCMS — Manage your content with ease",
  },
};

export default async function RootLayout({ children }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${poppins.variable} font-sans antialiased`}>
        <AuthProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem={false}
            disableTransitionOnChange
            nonce={nonce}
          >
            <SidebarProvider>
              <AppSidebar />
              <main className="w-full h-screen">
                <SidebarTrigger />
                <Navbar />
                {children}
                <Toaster />
              </main>
            </SidebarProvider>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
