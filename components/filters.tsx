import { DateFilter } from "@/components/date-filter";
import { AccountFilter } from "@/components/account-filter";

export const Filters = () => {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <AccountFilter />
      <DateFilter />
    </div>
  );
};
