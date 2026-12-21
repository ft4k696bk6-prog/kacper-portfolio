import { SearchBudgetPage, searchBudgetMetadata } from "@/components/SearchBudgetPage";

export const metadata = searchBudgetMetadata(true);

export default function Page() {
  return <SearchBudgetPage en={true} />;
}
