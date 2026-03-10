
// import ComponentCard from "../../components/common/ComponentCard";
// import PlayerTable from "./components/PlayerTable";


// export default function BasicTables() {
//   return (
//     <>
//       <div className="space-y-6">
//         <ComponentCard title="Users Management">
//           <PlayerTable/>
//         </ComponentCard>
//       </div>
//     </>
//   );
// }


import PlayerTable from "./components/PlayerTable";

export default function BasicTables() {
  return (
    <>
      <div className="space-y-6">
          <PlayerTable/>
      </div>
    </>
  );
}

