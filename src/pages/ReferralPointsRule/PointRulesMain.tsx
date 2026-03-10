
import ComponentCard from "../../components/common/ComponentCard";
import PointRulesManagement from "./Tables/PointRulesManagement";

export default function PointRulesMain() {
  return (
    <>
      <div className="space-y-6">
        <ComponentCard title="Points Rule Management">
          <PointRulesManagement/>
        </ComponentCard>
      </div>
    </>
  );
}