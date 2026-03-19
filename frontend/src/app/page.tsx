import { redirect } from "next/navigation";

const DEFAULT_CONTRACT = process.env.NEXT_PUBLIC_DEFAULT_CONTRACT;

export default function Home() {
  redirect(`/organism/${DEFAULT_CONTRACT}`);
}
