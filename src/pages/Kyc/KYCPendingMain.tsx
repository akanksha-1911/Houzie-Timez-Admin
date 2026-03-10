
// import PendingKycTable from "../../pages/Kyc/Table/PendingKycTable";

// export default function KYCPendingPage() {
//   return (
//     <div className="space-y-6">
//       <div className="flex items-center justify-between">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
//             Pending KYC Requests
//           </h1>
//           <p className="text-gray-600 dark:text-gray-400 mt-1">
//             Review and verify host KYC documents
//           </p>
//         </div>
//       </div>
      
//       <PendingKycTable />
//     </div>
//   );
// }



import ComponentCard from "../../components/common/ComponentCard";
import PendingKycTable from "./components/PendingKycTable";


export default function KYCPendingMain() {
  return (
    <>
      <div className="space-y-6">
        <ComponentCard title="Pending KYC Requests">
          <PendingKycTable/>
        </ComponentCard>
      </div>
    </>
  );
}
