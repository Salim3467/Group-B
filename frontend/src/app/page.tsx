import { redirect } from "next/navigation";

// Open the full KRI dashboard directly; the portal selector is intentionally bypassed.
export default function Home() {
  redirect("/dashboard");
}
