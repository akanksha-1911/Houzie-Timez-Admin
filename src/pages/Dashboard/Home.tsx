import MonthlySalesChart from "./components/MonthlySalesChart";
import StatisticsChart from "./components/StatisticsChart";
import MonthlyTarget from "./components/MonthlyTarget";
import PageMeta from "../../components/common/PageMeta";
import DashboardMetrics from "./components/DashboardMetrics";

export default function Home() {
  return (
    <>
      <PageMeta
        title="React.js Ecommerce Dashboard | TailAdmin - React.js Admin Dashboard Template"
        description="This is React.js Ecommerce Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      
      <div className="grid grid-cols-12 gap-4 md:gap-6">
        <div className="col-span-12">
          <DashboardMetrics />
        </div>

        <div className="col-span-12 lg:col-span-8">
          <div className="grid grid-cols-1 gap-4 md:gap-6">
            {/* Monthly Sales Chart */}
            <div className="col-span-1">
              <MonthlySalesChart />
            </div>
            
            {/* Statistics Chart */}
            <div className="col-span-1">
              <StatisticsChart />
            </div>
          </div>
        </div>

        {/* Second Row: Sidebar - Monthly Target */}
        <div className="col-span-12 lg:col-span-4">
          <MonthlyTarget />
        </div>

        {/* Third Row: Demographic and Recent Orders */}
        {/* <div className="col-span-12 xl:col-span-5">
          <DemographicCard />
        </div> */}

        {/* <div className="col-span-12 xl:col-span-7">
          <RecentOrders />
        </div> */}
      </div>
    </>
  );
}