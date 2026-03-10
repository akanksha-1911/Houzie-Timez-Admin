
// import ComponentCard from "../../components/common/ComponentCard";
// import HostTable from "./components/HostTable";


// export default function HostManagementMain() {
//   return (
//     <>
//       <div className="space-y-6">
//         <ComponentCard title="Host Management">
//           <HostTable />
//         </ComponentCard>
//       </div>
//     </>
//   );
// }

import HostTable from "./components/HostTable";

export default function HostManagementMain() {
  return (
    <>
      <div className="space-y-6">
          <HostTable />
      </div>
    </>
  );
}
