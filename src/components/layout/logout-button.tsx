import { logout } from "@/features/auth/actions";

export function LogoutButton() {
  return (
    <form action={logout}>
      <button className="btn btn-secondary">خروج</button>
    </form>
  );
}
