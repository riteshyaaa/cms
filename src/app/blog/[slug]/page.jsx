import DateFormat from "@/utils/dateFormat";
import { Calendar } from "lucide-react";
import Image from "next/image";

export default function SingleBlog({ params }) {
//   const { slug } = params;
  const tempTags = ["Space", "Exploration", "Mars"];
  return (
    <section className="w-full flex  px-4 py-2">
      <div className="flex flex-col items-center gap-4 w-full">
        <Image
          src="/thumbnails/become-backend-dev.png"
          alt="Blog Image"
          width={500}
          height={250}
          className="border border-gray-500 rounded-md w-[90%] md:w-175"
        />
        <div className="meta-of-blog  space-y-3">
          <div className="flex items-center gap-2 ">
            <Calendar className="text-gray-400  size-4" />
            <p>Created on: {DateFormat(new Date())} </p>
          </div>
          <div className="flex  gap-2  text-gray-400 ">
            <p className=" text-gray-400">Category:</p>
            <p className="badge border border-gray-400 bg-gray-700/30 w-fit rounded-md px-4 py-0.5 items-center text-sm">
              Space exploration
            </p>
          </div>
          <div className="flex  gap-2  text-gray-400 ">
            <p className=" text-gray-400  ">Tags:</p>
            {tempTags.map((tag) => {
              return (
                <p
                  key={tag}
                  className="badge border border-gray-400 bg-gray-700/30 w-fit rounded-md px-4 py-0.5 items-center text-sm"
                >
                  {tag}
                </p>
              );
            })}
          </div>
        </div>
        <div className=" w-[90%] md:w-2/3 px-2 py-2">
          <p>Lorem ipsum dolor, sit amet consectetur adipisicing elit. Dolorum quis provident, voluptatibus culpa perferendis
             vitae autem libero, porro corporis laborum a? Pariatur quae, tempore labore tempora accusantium harum nisi iure.
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Labore
            saepe velit, at perferendis deserunt animi. Commodi hic possimus,
            atque laborum, accusamus harum similique fugiat rem maxime culpa
            doloribus soluta qui? Obcaecati deserunt sapiente sed sunt, pariatur
            quibusdam molestiae veritatis, neque qui similique, repudiandae
            delectus. Recusandae modi officiis dolore harum maiores adipisci.
            Suscipit quos temporibus dolores provident mollitia voluptatibus
            quisquam possimus? Maiores, aut quasi labore nam soluta ratione
            pariatur est dolores nemo velit non dolorum ipsum porro? Enim,
            deserunt aspernatur, obcaecati unde, corrupti nihil porro deleniti
            impedit sapiente ipsa consectetur magnam? Et repudiandae asperiores,
            amet consequuntur culpa illum nulla accusamus ducimus quia magni ex
            harum perspiciatis earum vitae velit autem est dicta nam
            exercitationem mollitia corporis. Reiciendis cupiditate quia sit
            deserunt. Quam voluptatem corporis ipsum amet eum dicta possimus sed
            harum. Exercitationem harum, quas deleniti ipsa saepe laborum vitae
            aliquid distinctio illum aliquam dolorum quasi praesentium eius
            commodi explicabo cum earum? Excepturi sit eos nihil recusandae
            repudiandae quod modi quasi, repellat deserunt id atque asperiores
            obcaecati cupiditate similique alias amet reprehenderit eius
            officia. Ut, voluptatem. Illum mollitia corrupti ab tempore
            officiis.
          </p>
        </div>
      </div>
    </section>
  );
}
