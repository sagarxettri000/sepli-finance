import LoanDetailClient from "./LoanDetailClient";

export async function generateStaticParams() {
  return [{ id: "_" }];
}

export default function LoanDetailsPage() {
  return <LoanDetailClient />;
}
