import { SearchBudgetPage, searchBudgetMetadata } from "@/components/SearchBudgetPage";

export const metadata = searchBudgetMetadata(false);

export default function Page() {
  return <SearchBudgetPage en={false} />;
}
