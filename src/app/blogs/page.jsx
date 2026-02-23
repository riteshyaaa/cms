import Image from "next/image";
import Link from "next/link";

const fetchAllPost = async () => {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/get`);
    const data = await res.json();
    return data;
  } catch (error) {
    console.log(error, "error from fetching post");
  }
};
export default async function Blogs() {
  const blogsData = await fetchAllPost();
  const posts = blogsData.posts;
  // console.log(blogsData, "blogs data from api");
  // const blogData = [
  //   {
  //     title: "How to use our CMS",
  //     excerpt: "Learn how to use our CMS to manage your content effectively.",
  //     image: "/thumbnails/become-backend-dev.png",
  //     url: "/demo-blog",
  //   },
  //   {
  //     title: "Getting Started with Our Platform1",
  //     excerpt: "A beginner's guide to setting up and using our platform.",
  //     image: "/thumbnails/dreams.png",
  //     url: "/demo-blog",
  //   },
  //   {
  //     title: "Getting Started with Our Platform2",
  //     excerpt: "A beginner's guide to setting up and using our platform.",
  //     image: "/thumbnails/react-v-next.png",
  //     url: "/demo-blog",
  //   },
  //   {
  //     title: "Getting Started with Our Platform3",
  //     excerpt: "A beginner's guide to setting up and using our platform.",
  //     image: "/thumbnails/react-v-next.png",
  //     url: "/demo-blog",
  //   },
  //   {
  //     title: "Getting Started with Our Platform4",
  //     excerpt: "A beginner's guide to setting up and using our platform.",
  //     image: "/thumbnails/react-v-next.png",
  //     url: "/demo-blog",
  //   },
  //   {
  //     title: "Getting Started with Our Platform5",
  //     excerpt: "A beginner's guide to setting up and using our platform.",
  //     image: "/thumbnails/react-v-next.png",
  //     url: "/demo-blog",
  //   },
  // ];

  return (
    <section className="grid gap-4 grid-cols-2 md:grid-cols-3 p-8">
      {posts.map((blog, index) => {
        return (
          <BlogCard
            key={blog.title}
            title={blog.title}
            excerpt={blog.excerpt}
            image={blog.thumbnail}
            url={blog.slug}
          />
        );
      })}
    </section>
  );
}

function BlogCard({ title, excerpt, image, url }) {
  
  return (
    <div className="bg-gray-600/20 rounded-lg border flex flex-col p-1 gap-1 hover:scale-[1.03] transition-all delay-100 duration-300">
      {image && (
        <Image
          className="w-full rounded-md"
          src={image}
          width={300}
          height={170}
          alt={title}
        />
      )}
      <h2 className="text-xl font-bold text-gray-200">{title}</h2>
      <p className="text-sm text-gray-400">{excerpt}</p>
      <Link
        className="bg-zinc-600/70 py-2 px-3 rounded w-fit text-xs"
        href={`/blog/${url}`}
      >
        Read More
      </Link>
    </div>
  );
}
