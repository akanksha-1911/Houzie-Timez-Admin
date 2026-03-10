
import ComponentCard from "../../components/common/ComponentCard";
import TransactionsTable from "./components/TransactionsTable";


export default function TransactionsMainTable() {
  return (
    <>
      <div className="space-y-6">
        <ComponentCard title="Trsanctions and Billing">
          <TransactionsTable/>
        </ComponentCard>
      </div>
    </>
  );
}
