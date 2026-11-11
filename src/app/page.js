import { Icons } from "@/components/Icons";
import { Button } from "@/components/ui/button";
import { Layers, Zap } from "lucide-react";
import Link from "next/link";

export default function Landing() {
  return (
    <main className="w-full">
      <section className="flex justify-center h-[50vh] sm:h-[70vh] w-full ">
        <div className="flex flex-col gap-4 justify-center items-center text-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl">
              Manage your content with Ease
            </h1>
            <p className="text-gray-400 max-w-[700px] mx-auto">
              Streamline your content workflow, publish with confidence.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/sign-in"
              className="bg-gray-200 hover:bg-gray-300 transition-all duration-200 delay-100 text-black px-4 py-1 rounded"
            >
              Try it out!
            </Link>
            <Button variant={"outline"}>Learn more</Button>
          </div>
        </div>
      </section>
      <section className="min-h-screen sm:min-h-[50vh] bg-gray-600/10 w-full flex justify-center items-center px-4">
        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-3">
          <span className="flex flex-col items-center gap-2">
            <Icons.BlogCustomIcon className="w-16 h-16 text-white" />
            <h3 className="text-xl font-bold text-gray-100">Intuitive Editor</h3>
            <p className="text-gray-400 w-[70%] text-center">
              Create and edit content with user friendly interface
            </p>
          </span>
          <span className="flex flex-col items-center gap-2">
            <Layers size={50} />
            <h3 className="text-xl font-bold text-gray-100">Flexible Tools</h3>
            <p className="text-gray-400 w-[70%] text-center">
              Create and edit content with user friendly interface
            </p>
          </span>
          <span className="flex flex-col items-center gap-2">
            <Zap size={50} />
            <h3 className="text-xl font-bold text-gray-100">Blazing fast</h3>
            <p className="text-gray-400 w-[70%] text-center">
              Create and edit content with user friendly interface
            </p>
          </span>
        </div>
      </section>
      <section className="h-[60vh] sm:h-[50vh] w-full flex flex-col justify-center items-start ">
        <div className="max-w-[50%] mx-auto space-y-3 text-center">
          <h4 className="font-bold text-2xl">Ready to Transform your Content Journey?</h4>
          <p className="text-sm text-gray-400">
            Join thousands of content creators like you who chose GeekCMS
          </p>
          <div className="flex gap-2 justify-center">
            <Link href="/sign-in">
              <Button variant="outline">Get started for free</Button>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
