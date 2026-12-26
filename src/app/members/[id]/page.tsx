import MemberDetailClient from "./MemberDetailClient";

export async function generateStaticParams() {
  return [{ id: "_" }];
}

export default function MemberDetailsPage() {
  return <MemberDetailClient />;
}
