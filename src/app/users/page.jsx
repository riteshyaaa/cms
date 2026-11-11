import { auth } from "@/lib/auth";
import isAdmin from "@/utils/isAdmin";
import { prisma } from "@/lib/prisma";
import dateFormat from "@/utils/dateFormat";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "All Users",
};

export default async function UsersPage() {
  const session = await auth();
  if (!isAdmin(session)) {
    return (
      <div className="w-full min-h-[50vh] flex flex-col items-center justify-center gap-2 p-8 text-center">
        <h1 className="text-2xl font-bold text-gray-200">Access denied</h1>
        <p className="text-gray-400">You need admin access to view this page.</p>
      </div>
    );
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      _count: {
        select: { POST: true },
      },
    },
  });

  return (
    <section className="p-8 flex flex-col gap-4">
      <h1 className="text-2xl font-bold">All Users</h1>

      {users.length === 0 ? (
        <p className="text-gray-400">No users yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-800">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-800/60 text-gray-300">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Posts</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t border-gray-800">
                  <td className="px-4 py-3 font-medium text-gray-100">{user.name || "—"}</td>
                  <td className="px-4 py-3 text-gray-400">{user.email}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        user.role === "ADMIN"
                          ? "bg-purple-900/50 text-purple-300"
                          : "bg-gray-800 text-gray-400"
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400">{user._count.POST}</td>
                  <td className="px-4 py-3 text-gray-400">{dateFormat(user.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
