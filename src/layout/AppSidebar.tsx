// import { useCallback, useEffect, useRef, useState } from "react";
// import { Link, useLocation } from "react-router";

// import { HorizontaLDots} from "../icons";
// import {
//   ChevronDownIcon,
//   GridIcon,
//   UsersIcon,
//   Gamepad2Icon,
//   DollarSignIcon,
//   BarChart3Icon,
//   GiftIcon,
//   FileTextIcon
// } from "lucide-react";
// import { useSidebar } from "../context/SidebarContext";

// type NavItem = {
//   name: string;
//   icon: React.ReactNode;
//   path?: string;
  
//   subItems?: { name: string; path: string; pro?: boolean; new?: boolean }[];
// };

// const navItems: NavItem[] = [
//   {
//     icon: <GridIcon />,
//     name: "Dashboard",
//     path: "/", // moved path here
//   },
//   {
//     name: "User Management",
//     icon: <UsersIcon />,
//     subItems: [
//       { name: "Host Management", path: "/host", pro: false },
//       { name: "Players Management", path: "/Players", pro: false }
//     ],
//   },
//   {
//     name: "Game Management",
//     icon: <Gamepad2Icon />,
//     path: "/Game"
//   },

//   {
//     name: "Claims Patterns",
//     icon: <Gamepad2Icon/>,
//     path: "/create-patterns"
//   },
  
//   {
//     name: "Subscription",
//     icon: <DollarSignIcon />,
//     subItems: [
//       { name: "Plans Management", path: "/Plans", pro: false },
//       { name: "Host Subscriptions", path: "/host-subscription", pro: false },
//       { name: "Transactions & Billing", path: "/transactions", pro: false },
//     ],
//   },
//   {
//   name: "Referral Points Engine",
//   icon: <GiftIcon />,
//   subItems: [
//     { name: "Overview Dashboard", path: "/referral/overview", pro: false },
//     { name: "Activity Log", path: "/referral/activity", pro: false },
//     { name: "Point Rules", path: "/referral/rules", pro: false }
//   ],
// },
//   {
//     name: "Reports and Analytics",
//     icon: <BarChart3Icon/>,
//     path: "/basic-tables"
//   },
//  {
//     name: "CMS",
//     icon: <FileTextIcon />,
//     subItems: [
//       { name: "Announcements", path: "/announcements", pro: false },
//       { name: "FAQ", path: "/faq", pro: false },
//     ],
//   },
//   //  {
//   //   name: "SignIn",
//   //   icon: <FileTextIcon />,
//   //   path: "/signin"
//   // }
// ];

// const AppSidebar: React.FC = () => {
//   const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
//   const location = useLocation();

//   const [openSubmenu, setOpenSubmenu] = useState<{
//     type: "main";
//     index: number;
//   } | null>(null);
//   const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>(
//     {}
//   );
//   const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

//   const isActive = useCallback(
//     (path: string) => location.pathname === path,
//     [location.pathname]
//   );

//   useEffect(() => {
//     let submenuMatched = false;
//     navItems.forEach((nav, index) => {
//       if (nav.subItems) {
//         nav.subItems.forEach((subItem) => {
//           if (isActive(subItem.path)) {
//             setOpenSubmenu({
//               type: "main",
//               index,
//             });
//             submenuMatched = true;
//           }
//         });
//       }
//     });

//     if (!submenuMatched) {
//       setOpenSubmenu(null);
//     }
//   }, [location, isActive]);

//   useEffect(() => {
//     if (openSubmenu !== null) {
//       const key = `${openSubmenu.type}-${openSubmenu.index}`;
//       if (subMenuRefs.current[key]) {
//         setSubMenuHeight((prevHeights) => ({
//           ...prevHeights,
//           [key]: subMenuRefs.current[key]?.scrollHeight || 0,
//         }));
//       }
//     }
//   }, [openSubmenu]);

//   const handleSubmenuToggle = (index: number, menuType: "main") => {
//     setOpenSubmenu((prevOpenSubmenu) => {
//       if (
//         prevOpenSubmenu &&
//         prevOpenSubmenu.type === menuType &&
//         prevOpenSubmenu.index === index
//       ) {
//         return null;
//       }
//       return { type: menuType, index };
//     });
//   };

//   const renderMenuItems = (items: NavItem[], menuType: "main") => (
//     <ul className="flex flex-col gap-4">
//       {items.map((nav, index) => (
//         <li key={nav.name}>
//           {nav.subItems ? (
//             <button
//               onClick={() => handleSubmenuToggle(index, menuType)}
//               className={`menu-item group ${
//                 openSubmenu?.type === menuType && openSubmenu?.index === index
//                   ? "menu-item-active"
//                   : "menu-item-inactive"
//               } cursor-pointer ${
//                 !isExpanded && !isHovered
//                   ? "lg:justify-center"
//                   : "lg:justify-start"
//               }`}
//             >
//               <span
//                 className={`menu-item-icon-size  ${
//                   openSubmenu?.type === menuType && openSubmenu?.index === index
//                     ? "menu-item-icon-active"
//                     : "menu-item-icon-inactive"
//                 }`}
//               >
//                 {nav.icon}
//               </span>
//               {(isExpanded || isHovered || isMobileOpen) && (
//                 <span className="menu-item-text">{nav.name}</span>
//               )}
//               {(isExpanded || isHovered || isMobileOpen) && (
//                 <ChevronDownIcon
//                   className={`ml-auto w-5 h-5 transition-transform duration-200 ${
//                     openSubmenu?.type === menuType &&
//                     openSubmenu?.index === index
//                       ? "rotate-180 text-brand-500"
//                       : ""
//                   }`}
//                 />
//               )}
//             </button>
//           ) : (
//             nav.path && (
//               <Link
//                 to={nav.path}
//                 className={`menu-item group ${
//                   isActive(nav.path) ? "menu-item-active" : "menu-item-inactive"
//                 }`}
//               >
//                 <span
//                   className={`menu-item-icon-size ${
//                     isActive(nav.path)
//                       ? "menu-item-icon-active"
//                       : "menu-item-icon-inactive"
//                   }`}
//                 >
//                   {nav.icon}
//                 </span>
//                 {(isExpanded || isHovered || isMobileOpen) && (
//                   <span className="menu-item-text">{nav.name}</span>
//                 )}
//               </Link>
//             )
//           )}
//           {nav.subItems && (isExpanded || isHovered || isMobileOpen) && (
//             <div
//               ref={(el) => {
//                 subMenuRefs.current[`${menuType}-${index}`] = el;
//               }}
//               className="overflow-hidden transition-all duration-300"
//               style={{
//                 height:
//                   openSubmenu?.type === menuType && openSubmenu?.index === index
//                     ? `${subMenuHeight[`${menuType}-${index}`]}px`
//                     : "0px",
//               }}
//             >
//               <ul className="mt-2 space-y-1 ml-9">
//                 {nav.subItems.map((subItem) => (
//                   <li key={subItem.name}>
//                     <Link
//                       to={subItem.path}
//                       className={`menu-dropdown-item ${
//                         isActive(subItem.path)
//                           ? "menu-dropdown-item-active"
//                           : "menu-dropdown-item-inactive"
//                       }`}
//                     >
//                       {subItem.name}
//                       <span className="flex items-center gap-1 ml-auto">
//                         {subItem.new && (
//                           <span
//                             className={`ml-auto ${
//                               isActive(subItem.path)
//                                 ? "menu-dropdown-badge-active"
//                                 : "menu-dropdown-badge-inactive"
//                             } menu-dropdown-badge`}
//                           >
//                             new
//                           </span>
//                         )}
//                         {subItem.pro && (
//                           <span
//                             className={`ml-auto ${
//                               isActive(subItem.path)
//                                 ? "menu-dropdown-badge-active"
//                                 : "menu-dropdown-badge-inactive"
//                             } menu-dropdown-badge`}
//                           >
//                             pro
//                           </span>
//                         )}
//                       </span>
//                     </Link>
//                   </li>
//                 ))}
//               </ul>
//             </div>
//           )}
//         </li>
//       ))}
//     </ul>
//   );

//   return (
//     <aside
//       className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 
//         ${
//           isExpanded || isMobileOpen
//             ? "w-[290px]"
//             : isHovered
//             ? "w-[290px]"
//             : "w-[90px]"
//         }
//         ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
//         lg:translate-x-0`}
//       onMouseEnter={() => !isExpanded && setIsHovered(true)}
//       onMouseLeave={() => setIsHovered(false)}
//     >
//      <div className={`py-8 flex ${
//         !isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
//       }`}>
//         <Link to="/">
//           {isExpanded || isHovered || isMobileOpen ? (
//             <span className="text-xl font-bold text-gray-900 dark:text-white">
//               Tambola Admin
//             </span>
//           ) : (
//             <span className="text-lg font-bold text-gray-900 dark:text-white">
//               TA
//             </span>
//           )}
//         </Link>
//       </div>
//       <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
//         <nav className="mb-6">
//           <div className="flex flex-col gap-4">
//             <div>
//               <h2
//                 className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${
//                   !isExpanded && !isHovered
//                     ? "lg:justify-center"
//                     : "justify-start"
//                 }`}
//               >
//                 {isExpanded || isHovered || isMobileOpen ? (
//                   "Menu"
//                 ) : (
//                   <HorizontaLDots className="size-6" />
//                 )}
//               </h2>
//               {renderMenuItems(navItems, "main")}
//             </div>
//           </div>
//         </nav>
//       </div>
//     </aside>
//   );
// };

// export default AppSidebar;


import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";

import { HorizontaLDots} from "../icons";
import {
  ChevronDownIcon,
  GridIcon,
  UsersIcon,
  Gamepad2Icon,
  DollarSignIcon,
  BarChart3Icon,
  GiftIcon,
  FileTextIcon
} from "lucide-react";
import { useSidebar } from "../context/SidebarContext";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  
  subItems?: { name: string; path: string; pro?: boolean; new?: boolean }[];
};

const navItems: NavItem[] = [
  {
    icon: <GridIcon />,
    name: "Dashboard",
    path: "/",
  },
  {
    name: "User Management",
    icon: <UsersIcon />,
    subItems: [
      { name: "Host Management", path: "/host", pro: false },
      { name: "Players Management", path: "/Players", pro: false }
    ],
  },
  {
    name: "Game Management",
    icon: <Gamepad2Icon />,
    path: "/Game"
  },
  {
    name: "Claims Patterns",
    icon: <Gamepad2Icon/>,
    path: "/create-patterns"
  },
  {
    name: "Subscription",
    icon: <DollarSignIcon />,
    subItems: [
      { name: "Plans Management", path: "/Plans", pro: false },
      { name: "Host Subscriptions Requests", path: "/subscription-request", pro: false },
      // { name: "Transactions & Billing", path: "/transactions", pro: false },
    ],
  },
  {
    name: "Referral Points Engine",
    icon: <GiftIcon />,
    subItems: [
      { name: "Overview Dashboard", path: "/referral/overview", pro: false },
      { name: "Activity Log", path: "/referral/activity", pro: false },
      // { name: "Point Rules", path: "/referral/rules", pro: false }
    ],
  },
  // {
  //   name: "Reports and Analytics",
  //   icon: <BarChart3Icon/>,
  //   path: "/basic-tables"
  // },
   {
    name: "Slider",
    icon: <BarChart3Icon/>,
    path: "/sliders"
  },
  {
    name: "CMS",
    icon: <FileTextIcon />,
    subItems: [
      { name: "Notifications", path: "/notifications", pro: false },
      { name: "FAQ", path: "/faq", pro: false },
    ],
  },
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const location = useLocation();

  const [openSubmenu, setOpenSubmenu] = useState<{
    type: "main";
    index: number;
  } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>(
    {}
  );
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const isActive = useCallback(
    (path: string) => location.pathname === path,
    [location.pathname]
  );

  useEffect(() => {
    let submenuMatched = false;
    navItems.forEach((nav, index) => {
      if (nav.subItems) {
        nav.subItems.forEach((subItem) => {
          if (isActive(subItem.path)) {
            setOpenSubmenu({
              type: "main",
              index,
            });
            submenuMatched = true;
          }
        });
      }
    });

    if (!submenuMatched) {
      setOpenSubmenu(null);
    }
  }, [location, isActive]);

  useEffect(() => {
    if (openSubmenu !== null) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prevHeights) => ({
          ...prevHeights,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0,
        }));
      }
    }
  }, [openSubmenu]);

  const handleSubmenuToggle = (index: number, menuType: "main") => {
    setOpenSubmenu((prevOpenSubmenu) => {
      if (
        prevOpenSubmenu &&
        prevOpenSubmenu.type === menuType &&
        prevOpenSubmenu.index === index
      ) {
        return null;
      }
      return { type: menuType, index };
    });
  };

  const renderMenuItems = (items: NavItem[], menuType: "main") => (
    <ul className="flex flex-col gap-1">
      {items.map((nav, index) => (
        <li key={nav.name}>
          {nav.subItems ? (
            <button
              onClick={() => handleSubmenuToggle(index, menuType)}
              className={`flex items-center w-full px-3 py-3 rounded-lg transition-all duration-200 group cursor-pointer ${
                !isExpanded && !isHovered
                  ? "lg:justify-center"
                  : "lg:justify-start"
              } ${
                openSubmenu?.type === menuType && openSubmenu?.index === index
                  ? "text-white bg-blue-900/30"
                  : "text-blue-100 hover:bg-blue-700/50 hover:text-white"
              }`}
            >
              <span
                className={`flex items-center justify-center w-5 h-5 transition-colors ${
                  openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? "text-white"
                    : "text-blue-100 group-hover:text-white"
                }`}
              >
                {nav.icon}
              </span>
              {(isExpanded || isHovered || isMobileOpen) && (
                <span className="ml-3 text-sm font-medium whitespace-nowrap overflow-hidden text-ellipsis">
                  {nav.name}
                </span>
              )}
              {(isExpanded || isHovered || isMobileOpen) && (
                <ChevronDownIcon
                  className={`ml-auto w-4 h-4 transition-transform duration-200 ${
                    openSubmenu?.type === menuType &&
                    openSubmenu?.index === index
                      ? "rotate-180 text-white"
                      : "text-blue-100 group-hover:text-white"
                  }`}
                />
              )}
            </button>
          ) : (
            nav.path && (
              <Link
                to={nav.path}
                className={`flex items-center w-full px-3 py-3 rounded-lg transition-all duration-200 group ${
                  !isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "lg:justify-start"
                } ${
                  isActive(nav.path)
                    ? "text-white bg-blue-900/30"
                    : "text-blue-100 hover:bg-blue-700/50 hover:text-white"
                }`}
              >
                <span
                  className={`flex items-center justify-center w-5 h-5 transition-colors ${
                    isActive(nav.path)
                      ? "text-white"
                      : "text-blue-100 group-hover:text-white"
                  }`}
                >
                  {nav.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className="ml-3 text-sm font-medium whitespace-nowrap overflow-hidden text-ellipsis">
                    {nav.name}
                  </span>
                )}
              </Link>
            )
          )}
          {nav.subItems && (isExpanded || isHovered || isMobileOpen) && (
            <div
              ref={(el) => {
                subMenuRefs.current[`${menuType}-${index}`] = el;
              }}
              className="overflow-hidden transition-all duration-300"
              style={{
                height:
                  openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? `${subMenuHeight[`${menuType}-${index}`]}px`
                    : "0px",
              }}
            >
              <ul className="mt-1 space-y-1 ml-9">
                {nav.subItems.map((subItem) => (
                  <li key={subItem.name}>
                    <Link
                      to={subItem.path}
                      className={`flex items-center w-full px-3 py-2 rounded-md text-sm transition-all duration-200 group ${
                        isActive(subItem.path)
                          ? "text-white bg-blue-900/30 border-l-2 border-white"
                          : "text-blue-100 hover:bg-blue-700/50 hover:text-white"
                      }`}
                    >
                      <span className="whitespace-nowrap overflow-hidden text-ellipsis">
                        {subItem.name}
                      </span>
                      <span className="flex items-center gap-1 ml-auto">
                        {subItem.new && (
                          <span
                            className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                              isActive(subItem.path)
                                ? "bg-blue-500 text-white"
                                : "bg-blue-400 text-blue-100 group-hover:bg-blue-500 group-hover:text-white"
                            }`}
                          >
                            new
                          </span>
                        )}
                        {subItem.pro && (
                          <span
                            className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                              isActive(subItem.path)
                                ? "bg-yellow-500 text-blue-900"
                                : "bg-yellow-400 text-blue-900 group-hover:bg-yellow-500"
                            }`}
                          >
                            pro
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <aside
      className={`fixed mt-10 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-[#002147] h-screen transition-all duration-300 ease-in-out z-50 border-r border-[#1C39BB] 
        ${
          isExpanded || isMobileOpen
            ? "w-[280px]"
            : isHovered
            ? "w-[280px]"
            : "w-[80px]"
        }
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      
    {/* Logo Section */}
      <div className={`py-8 flex border-b border-blue-700 ${
        !isExpanded && !isHovered ? "lg:justify-center" : "justify-center"
      }`}>
        <Link to="/" className="flex items-center justify-center">
          {isExpanded || isHovered || isMobileOpen ? (
            <div className="flex items-center space-x-3">
              <img 
                src="/houzie-timez-logo.png" 
                alt="Tambola Admin Logo"
                className="w-14 h-14 object-contain"
              />
            </div>
          ) : (
            <img 
              src="/houzie-timez-logo.png" 
              alt="Tambola Admin Logo"
              className="w-14 h-14 object-contain"
            />
          )}
        </Link>
      </div>

      {/* Navigation Section */}
      <div className="flex-1 flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar py-6">
        <nav className="flex-1">
          <div className="flex flex-col gap-2">
            <div>
              <h2
                className={`mb-4 text-xs uppercase font-semibold flex leading-[20px] text-blue-100 ${
                  !isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "justify-start"
                }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  "Main Menu"
                ) : (
                  <HorizontaLDots className="size-5 text-blue-100" />
                )}
              </h2>
              {renderMenuItems(navItems, "main")}
            </div>
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;