import { redirect } from "next/navigation";

export default function Index() {
  redirect("/home"); // middleware sends signed-out users to /login
}
