export default function isAdmin(session) {
  if (!session?.user) {
    return false;
  }
  return session.user.role === "ADMIN";
}
