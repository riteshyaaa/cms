export default function canPublish(session) {
  const role = session?.user?.role;
  return role === "ADMIN" || role === "AUTHOR";
}
