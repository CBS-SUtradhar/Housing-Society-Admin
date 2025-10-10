
// // Sidebar.js
// import React, { useState, useEffect, useContext } from "react";
// import { NavLink } from "react-router-dom";
// import {
//   FaTachometerAlt, FaPlusCircle, FaListAlt, FaUsers, FaChartLine,
//   FaBell, FaCog, FaSignOutAlt, FaAngleDoubleLeft, FaAngleDoubleRight,
//   FaBars, FaBullhorn
// } from "react-icons/fa";
// import { GetSocietiesApi } from "../APICall/APIService";
// import { UserContext } from "../context/UserContext";

// const Sidebar = () => {
//   const { user } = useContext(UserContext);
//   const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
//   const [collapsed, setCollapsed] = useState(window.innerWidth <= 768);
//   const [societies, setSocieties] = useState([]);

//   useEffect(() => {
//     const handleResize = () => {
//       const mobile = window.innerWidth <= 768;
//       setIsMobile(mobile);
//       setCollapsed(mobile);
//     };
//     window.addEventListener("resize", handleResize);
//     return () => window.removeEventListener("resize", handleResize);
//   }, []);

//   useEffect(() => {
//     const fetchSocieties = async () => {
//       try {
//         const res = await GetSocietiesApi({});
//         if (res?.Success && res.Data) {
//           let societyData = res.Data;
//           // Non-Super Admins see only their society
//           if (user && user.roleId !== 161) {
//             societyData = societyData.filter(
//               (s) => s.society_id === user.societyId
//             );
//           }
//           setSocieties(societyData);
//         }
//       } catch (error) {
//         console.error(error);
//       }
//     };
//     fetchSocieties();
//   }, [user]);

//   const sidebarStyle = {
//     width: collapsed ? (isMobile ? "0" : "60px") : (isMobile ? "200px" : "240px"),
//     backgroundColor: "#ffffff",
//     height: "100vh",
//     borderRight: "1px solid #ccc",
//     display: "flex",
//     flexDirection: "column",
//     position: isMobile ? "fixed" : "relative",
//     top: 0,
//     left: 0,
//     zIndex: 1000,
//     transition: "all 0.3s ease",
//     transform: collapsed && isMobile ? "translateX(-100%)" : "translateX(0)",
//     boxShadow: isMobile && !collapsed ? "2px 0 6px rgba(0,0,0,0.15)" : "none",
//     overflow: "hidden",
//   };

//   const menuItemStyle = {
//     display: "flex",
//     alignItems: "center",
//     marginBottom: "10px",
//     padding: "10px",
//     borderRadius: "8px",
//     transition: "all 0.3s ease",
//     justifyContent: collapsed ? "center" : "flex-start",
//     cursor: "pointer",
//   };

//   const iconStyle = { marginRight: collapsed ? "0" : "10px", fontSize: "1.1rem" };
//   const activeStyle = { background: "#e6f0ff", color: "#2979ff" };

//   const menuItems = [
//     { icon: <FaTachometerAlt />, label: "Dashboard", to: "/dashboard" },
//     // Register Society only for Super Admin
//     ...(user?.roleId === 161
//       ? [{ icon: <FaPlusCircle />, label: "Register Society", to: "/register-society" }]
//       : []),
//     { icon: <FaListAlt />, label: "Society List", to: "/society-list" },
//     { icon: <FaUsers />, label: "All Properties", to: "/AllPropertyFlat" },
//     { icon: <FaBullhorn />, label: "Society Notice", to: "/society-notice" },
//     { icon: <FaChartLine />, label: "Reports & Analytics", to: "/reports" },
//     { icon: <FaBell />, label: "Notifications", to: "/notifications" },
//     { icon: <FaCog />, label: "Settings", to: "/settings" },
//   ];

//   return (
//     <>
//       {/* Mobile Toggle Button */}
//       {isMobile && collapsed && (
//         <button
//           onClick={() => setCollapsed((prev) => !prev)}
//           style={{
//             position: "fixed",
//             top: "7px",
//             left: "10px",
//             zIndex: 1100,
//             background: "#fff",
//             border: "1px solid #ccc",
//             borderRadius: "4px",
//             padding: "6px 8px",
//             fontSize: "1.2rem",
//             color: "#2979ff",
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//           }}
//         >
//           <FaBars />
//         </button>
//       )}

//       {/* Overlay for mobile */}
//       {isMobile && !collapsed && (
//         <div
//           onClick={() => setCollapsed(true)}
//           style={{
//             position: "fixed",
//             top: "15px",
//             left: 0,
//             width: "100vw",
//             height: "100vh",
//             backgroundColor: "rgba(0,0,0,0.3)",
//             zIndex: 999,
//           }}
//         />
//       )}

//       <div style={sidebarStyle}>
//         {/* Header */}
//         <div
//           style={{
//             position: "sticky",
//             top: 0,
//             background: "#fff",
//             zIndex: 1001,
//             padding: "15px",
//             borderBottom: "1px solid #ddd",
//             display: "flex",
//             alignItems: "center",
//           }}
//         >
//           <button
//             onClick={() => setCollapsed((prev) => !prev)}
//             style={{
//               background: "none",
//               border: "none",
//               cursor: "pointer",
//               fontSize: "1.2rem",
//               color: "#2979ff",
//               marginRight: "10px",
//             }}
//           >
//             {isMobile ? (
//               <FaAngleDoubleLeft />
//             ) : collapsed ? (
//               <FaAngleDoubleRight />
//             ) : (
//               <FaAngleDoubleLeft />
//             )}
//           </button>

//           {!collapsed && (
//             <div>
//               <h2 style={{ fontSize: "1rem", margin: 0 }}>
//                 {user?.roleId === 161
//                   ? "Super Admin"
//                   : user?.roleId === 159
//                   ? "Society Admin"
//                   : societies[0]?.descn || "Agent"}
//               </h2>
//               <p style={{ fontSize: "0.8rem", margin: 0, color: "#777" }}>
//                 {societies[0]?.societyName || ""}
//               </p>
//             </div>
//           )}
//         </div>

//         {/* Menu Items */}
//         <div style={{ flexGrow: 1, overflowY: "auto", padding: "10px" }}>
//           {menuItems.map((item, index) => (
//             <NavLink
//               key={index}
//               to={item.to}
//               onClick={() => isMobile && setCollapsed(true)}
//               style={({ isActive }) => ({
//                 ...menuItemStyle,
//                 ...(isActive ? activeStyle : {}),
//                 textDecoration: "none",
//                 color: "inherit",
//               })}
//             >
//               <div style={iconStyle}>{item.icon}</div>
//               {!collapsed && <span>{item.label}</span>}
//             </NavLink>
//           ))}

//           <hr style={{ margin: "1rem 0" }} />

//           {/* Logout */}
//           <div onClick={() => alert("Logout clicked")} style={{ ...menuItemStyle }}>
//             <div style={iconStyle}>
//               <FaSignOutAlt />
//             </div>
//             {!collapsed && <span>Logout</span>}
//           </div>
//         </div>

//         {/* Footer User Info */}
//         {(!collapsed || !isMobile) && (
//           <NavLink
//             to="/profile"
//             onClick={() => isMobile && setCollapsed(true)}
//             style={{
//               textDecoration: "none",
//               color: "inherit",
//               display: "flex",
//               alignItems: "center",
//               padding: "10px",
//               borderTop: "1px solid #ddd",
//             }}
//           >
//             <img
//               src="https://i.pravatar.cc/30"
//               alt="User"
//               style={{
//                 borderRadius: "50%",
//                 marginRight: collapsed ? 0 : "10px",
//               }}
//             />
//             {!collapsed && (
//               <div>
//                 <div style={{ fontSize: "0.85rem", fontWeight: 600 }}>
//                   {user?.fullName || user?.descn || "User"}
//                 </div>
//                 <div style={{ fontSize: "0.75rem", color: "#888" }}>
//                   {user?.email || "no-email@example.com"}
//                 </div>
//               </div>
//             )}
//           </NavLink>
//         )}
//       </div>
//     </>
//   );
// };

// export default Sidebar;


// Sidebar.js
// import React, { useState, useEffect, useContext } from "react";
// import { NavLink } from "react-router-dom";
// import {
//   FaTachometerAlt,
//   FaPlusCircle,
//   FaListAlt,
//   FaUsers,
//   FaChartLine,
//   FaBell,
//   FaCog,
//   FaSignOutAlt,
//   FaAngleDoubleLeft,
//   FaAngleDoubleRight,
//   FaBars,
//   FaBullhorn,
// } from "react-icons/fa";
// import { GetSocietiesApi } from "../APICall/APIService";
// import { UserContext } from "../context/UserContext";

// const Sidebar = () => {
//   const { user } = useContext(UserContext);
//   const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
//   const [collapsed, setCollapsed] = useState(window.innerWidth <= 768);
//   const [societies, setSocieties] = useState([]);

//   useEffect(() => {
//     const handleResize = () => {
//       const mobile = window.innerWidth <= 768;
//       setIsMobile(mobile);
//       setCollapsed(mobile); // auto collapse on mobile
//     };
//     window.addEventListener("resize", handleResize);
//     return () => window.removeEventListener("resize", handleResize);
//   }, []);

//   useEffect(() => {
//     const fetchSocieties = async () => {
//       try {
//         const res = await GetSocietiesApi({});
//         if (res?.Success && res.Data) {
//           let societyData = res.Data;
//           if (user && user.roleId !== 161) {
//             societyData = societyData.filter(
//               (s) => s.society_id === user.societyId
//             );
//           }
//           setSocieties(societyData);
//         }
//       } catch (error) {
//         console.error(error);
//       }
//     };
//     fetchSocieties();
//   }, [user]);

//   const sidebarStyle = {
//     width: collapsed ? (isMobile ? "0" : "60px") : isMobile ? "220px" : "240px",
//     backgroundColor: "#ffffff",
//     height: "100vh",
//     borderRight: "1px solid #ccc",
//     display: "flex",
//     flexDirection: "column",
//     position: isMobile ? "fixed" : "relative",
//     top: 0,
//     left: 0,
//     zIndex: 1000,
//     transition: "all 0.3s ease",
//     transform: collapsed && isMobile ? "translateX(-100%)" : "translateX(0)",
//     boxShadow: isMobile && !collapsed ? "2px 0 6px rgba(0,0,0,0.15)" : "none",
//     overflow: "hidden",
//   };

//   const menuItemStyle = {
//     display: "flex",
//     alignItems: "center",
//     marginBottom: "10px",
//     padding: "10px",
//     borderRadius: "8px",
//     transition: "all 0.3s ease",
//     justifyContent: collapsed ? "center" : "flex-start",
//     cursor: "pointer",
//   };

//   const iconStyle = {
//     marginRight: collapsed ? "0" : "10px",
//     fontSize: "1.1rem",
//     minWidth: "20px",
//     textAlign: "center",
//   };

//   const activeStyle = { background: "#e6f0ff", color: "#2979ff" };

//   const menuItems = [
//     { icon: <FaTachometerAlt />, label: "Dashboard", to: "/dashboard" },
//     ...(user?.roleId === 161
//       ? [
//           {
//             icon: <FaPlusCircle />,
//             label: "Register Society",
//             to: "/register-society",
//           },
//         ]
//       : []),
//     { icon: <FaListAlt />, label: "Society List", to: "/society-list" },
//     { icon: <FaUsers />, label: "All Properties", to: "/AllPropertyFlat" },
//     { icon: <FaBullhorn />, label: "Society Notice", to: "/society-notice" },
//     { icon: <FaChartLine />, label: "Reports & Analytics", to: "/reports" },
//     { icon: <FaBell />, label: "Notifications", to: "/notifications" },
//     { icon: <FaCog />, label: "Settings", to: "/settings" },
//   ];

//   return (
//     <>
//       {/* Mobile Toggle Button */}
//       {isMobile && collapsed && (
//         <button
//           onClick={() => setCollapsed(false)}
//           style={{
//             position: "fixed",
//             top: "10px",
//             left: "10px",
//             zIndex: 1100,
//             background: "#fff",
//             border: "1px solid #ccc",
//             borderRadius: "4px",
//             padding: "6px 8px",
//             fontSize: "1.2rem",
//             color: "#2979ff",
//           }}
//         >
//           <FaBars />
//         </button>
//       )}

//       {/* Overlay for mobile */}
//       {isMobile && !collapsed && (
//         <div
//           onClick={() => setCollapsed(true)}
//           style={{
//             position: "fixed",
//             top: 0,
//             left: 0,
//             width: "100vw",
//             height: "100vh",
//             backgroundColor: "rgba(0,0,0,0.3)",
//             zIndex: 999,
//           }}
//         />
//       )}

//       {/* Sidebar */}
//       <div style={sidebarStyle}>
//         {/* Header */}
//         <div
//           style={{
//             position: "sticky",
//             top: 0,
//             background: "#fff",
//             zIndex: 1001,
//             padding: "15px",
//             borderBottom: "1px solid #ddd",
//             display: "flex",
//             alignItems: "center",
//           }}
//         >
//           <button
//             onClick={() => setCollapsed((prev) => !prev)}
//             style={{
//               background: "none",
//               border: "none",
//               cursor: "pointer",
//               fontSize: "1.2rem",
//               color: "#2979ff",
//               marginRight: "10px",
//             }}
//           >
//             {isMobile ? (
//               <FaAngleDoubleLeft />
//             ) : collapsed ? (
//               <FaAngleDoubleRight />
//             ) : (
//               <FaAngleDoubleLeft />
//             )}
//           </button>

//           {!collapsed && (
//             <div>
//               <h2 style={{ fontSize: "1rem", margin: 0 }}>
//                 {user?.roleId === 161
//                   ? "Super Admin"
//                   : user?.roleId === 159
//                   ? "Society Admin"
//                   : societies[0]?.descn || "Agent"}
//               </h2>
//               <p style={{ fontSize: "0.8rem", margin: 0, color: "#777" }}>
//                 {societies[0]?.societyName || ""}
//               </p>
//             </div>
//           )}
//         </div>

//         {/* Menu */}
//         <div style={{ flexGrow: 1, overflowY: "auto", padding: "10px" }}>
//           {menuItems.map((item, index) => (
//             <NavLink
//               key={index}
//               to={item.to}
//               onClick={() => isMobile && setCollapsed(true)}
//               style={({ isActive }) => ({
//                 ...menuItemStyle,
//                 ...(isActive ? activeStyle : {}),
//                 textDecoration: "none",
//                 color: "inherit",
//               })}
//             >
//               <div style={iconStyle}>{item.icon}</div>
//               {!collapsed && <span>{item.label}</span>}
//             </NavLink>
//           ))}

//           <hr style={{ margin: "1rem 0" }} />

//           {/* Logout */}
//           <div
//             onClick={() => alert("Logout clicked")}
//             style={{ ...menuItemStyle }}
//           >
//             <div style={iconStyle}>
//               <FaSignOutAlt />
//             </div>
//             {!collapsed && <span>Logout</span>}
//           </div>
//         </div>

//         {/* Footer User Info */}
//         {(!collapsed || !isMobile) && (
//           <NavLink
//             to="/profile"
//             onClick={() => isMobile && setCollapsed(true)}
//             style={{
//               textDecoration: "none",
//               color: "inherit",
//               display: "flex",
//               alignItems: "center",
//               padding: "10px",
//               borderTop: "1px solid #ddd",
//             }}
//           >
//             <img
//               src="https://i.pravatar.cc/30"
//               alt="User"
//               style={{
//                 borderRadius: "50%",
//                 marginRight: collapsed ? 0 : "10px",
//               }}
//             />
//             {!collapsed && (
//               <div>
//                 <div style={{ fontSize: "0.85rem", fontWeight: 600 }}>
//                   {user?.fullName || user?.descn || "User"}
//                 </div>
//                 <div style={{ fontSize: "0.75rem", color: "#888" }}>
//                   {user?.email || "no-email@example.com"}
//                 </div>
//               </div>
//             )}
//           </NavLink>
//         )}
//       </div>
//     </>
//   );
// };

// export default Sidebar;


//responsive code
// import React, { useState, useEffect, useContext } from "react";
// import { NavLink } from "react-router-dom";
// import { FaTachometerAlt, FaPlusCircle, FaListAlt, FaUsers, FaChartLine, FaBell, FaCog, FaSignOutAlt, FaAngleDoubleLeft, FaAngleDoubleRight, FaBullhorn } from "react-icons/fa";
// import { GetSocietiesApi } from "../APICall/APIService";
// import { UserContext } from "../context/UserContext";

// const Sidebar = ({ open, setOpen, isMobile }) => {
//   const { user } = useContext(UserContext);
//   const [societies, setSocieties] = useState([]);

//   useEffect(() => {
//     const fetchSocieties = async () => {
//       try {
//         const res = await GetSocietiesApi({});
//         if (res?.Success && res.Data) {
//           let societyData = res.Data;
//           if (user && user.roleId !== 161) {
//             societyData = societyData.filter((s) => s.society_id === user.societyId);
//           }
//           setSocieties(societyData);
//         }
//       } catch (error) {
//         console.error(error);
//       }
//     };
//     fetchSocieties();
//   }, [user]);

//   const sidebarStyle = {
//     width: open ? (isMobile ? "220px" : "240px") : isMobile ? "0" : "60px",
//     backgroundColor: "#fff",
//     height: "100vh",
//     borderRight: "1px solid #ccc",
//     display: "flex",
//     flexDirection: "column",
//     position: isMobile ? "fixed" : "relative",
//     top: 0,
//     left: 0,
//     zIndex: 1100,
//     transition: "all 0.3s ease",
//     overflow: "hidden",
//     boxShadow: isMobile && open ? "2px 0 6px rgba(0,0,0,0.15)" : "none",
//   };

//   const menuItemStyle = {
//     display: "flex",
//     alignItems: "center",
//     marginBottom: "10px",
//     padding: "10px",
//     borderRadius: "8px",
//     justifyContent: open ? "flex-start" : "center",
//     cursor: "pointer",
//   };

//   const iconStyle = { marginRight: open ? "10px" : "0", fontSize: "1.1rem" };
//   const activeStyle = { background: "#e6f0ff", color: "#2979ff" };

//   const menuItems = [
//     { icon: <FaTachometerAlt />, label: "Dashboard", to: "/dashboard" },
//     ...(user?.roleId === 161 ? [{ icon: <FaPlusCircle />, label: "Register Society", to: "/register-society" }] : []),
//     { icon: <FaListAlt />, label: "Society List", to: "/society-list" },
//     { icon: <FaUsers />, label: "All Properties", to: "/AllPropertyFlat" },
//     { icon: <FaBullhorn />, label: "Society Notice", to: "/society-notice" },
//     { icon: <FaChartLine />, label: "Reports & Analytics", to: "/reports" },
//     { icon: <FaBell />, label: "Notifications", to: "/notifications" },
//     { icon: <FaCog />, label: "Settings", to: "/settings" },
//   ];

//   return (
//     <>
//       {/* Overlay for mobile */}
//       {isMobile && open && <div onClick={() => setOpen(false)} style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", backgroundColor: "rgba(0,0,0,0.3)", zIndex: 1000 }} />}

//       {/* Sidebar */}
//       <div style={sidebarStyle}>
//         {/* Header */}
//         <div style={{ position: "sticky", top: 0, background: "#fff", zIndex: 1001, padding: "15px", borderBottom: "1px solid #ddd", display: "flex", alignItems: "center" }}>
//           <button onClick={() => setOpen(!open)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.2rem", color: "#2979ff", marginRight: "10px" }}>
//             {open ? <FaAngleDoubleLeft /> : <FaAngleDoubleRight />}
//           </button>
//           {open && <h2 style={{ fontSize: "1rem", margin: 0 }}>{user?.roleId === 161 ? "Super Admin" : societies[0]?.descn || "Agent"}</h2>}
//         </div>

//         {/* Menu */}
//         <div style={{ flexGrow: 1, overflowY: "auto", padding: "10px" }}>
//           {menuItems.map((item, i) => (
//             <NavLink key={i} to={item.to} onClick={() => isMobile && setOpen(false)} style={({ isActive }) => ({ ...menuItemStyle, ...(isActive ? activeStyle : {}), textDecoration: "none", color: "inherit" })}>
//               <div style={iconStyle}>{item.icon}</div>
//               {open && <span>{item.label}</span>}
//             </NavLink>
//           ))}
//         </div>
//       </div>
//     </>
//   );
// };

// export default Sidebar;


import React, { useState, useEffect, useContext } from "react";
import { NavLink } from "react-router-dom";
import {
  FaTachometerAlt,
  FaPlusCircle,
  FaListAlt,
  FaUsers,
  FaChartLine,
  FaBell,
  FaCog,
  FaAngleDoubleLeft,
  FaAngleDoubleRight,
  FaBullhorn,
} from "react-icons/fa";
import { GetSocietiesApi } from "../APICall/APIService";
import { UserContext } from "../context/UserContext";

const Sidebar = ({ open, setOpen, isMobile }) => {
  const { user } = useContext(UserContext);
  const [societies, setSocieties] = useState([]);

  useEffect(() => {
    const fetchSocieties = async () => {
      try {
        const res = await GetSocietiesApi({});
        if (res?.Success && res.Data) {
          let data = res.Data;
          if (user && user.roleId !== 161) {
            data = data.filter((s) => s.society_id === user.societyId);
          }
          setSocieties(data);
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchSocieties();
  }, [user]);

  const sidebarStyle = {
    width: open ? (isMobile ? "80%" : "240px") : isMobile ? "0" : "60px",
    backgroundColor: "#fff",
    height: "100vh",
    borderRight: "1px solid #ccc",
    display: "flex",
    flexDirection: "column",
    position: isMobile ? "fixed" : "relative",
    top: 0,
    left: 0,
    zIndex: 1300,
    transition: "all 0.3s ease",
    overflowX: "hidden",
    boxShadow: isMobile && open ? "2px 0 6px rgba(0,0,0,0.15)" : "none",
  };

  const menuItemStyle = {
    display: "flex",
    alignItems: "center",
    marginBottom: "10px",
    padding: "10px",
    borderRadius: "8px",
    justifyContent: open ? "flex-start" : "center",
    cursor: "pointer",
  };

  const iconStyle = {
    marginRight: open ? "10px" : "0",
    fontSize: "1.1rem",
    minWidth: "20px",
  };

  const activeStyle = {
    background: "#e6f0ff",
    color: "#2979ff",
  };

  const menuItems = [
    { icon: <FaTachometerAlt />, label: "Dashboard", to: "/dashboard" },
    ...(user?.roleId === 161
      ? [{ icon: <FaPlusCircle />, label: "Register Society", to: "/register-society" }]
      : []),
    { icon: <FaListAlt />, label: "Society List", to: "/society-list" },
    { icon: <FaUsers />, label: "All Properties", to: "/AllPropertyFlat" },
    { icon: <FaBullhorn />, label: "Society Notice", to: "/society-notice" },
    { icon: <FaChartLine />, label: "Reports & Analytics", to: "/reports" },
    { icon: <FaBell />, label: "Notifications", to: "/notifications" },
    { icon: <FaCog />, label: "Settings", to: "/settings" },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isMobile && open && (
        <div
          onClick={() => setOpen(false)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0,0,0,0.3)",
            zIndex: 1200,
          }}
        />
      )}

      {/* Sidebar */}
      <div style={sidebarStyle}>
        {/* Header */}
        <div
          style={{
            padding: "15px",
            borderBottom: "1px solid #ddd",
            display: "flex",
            alignItems: "center",
          }}
        >
          <button
            onClick={() => setOpen(!open)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: "1.2rem",
              color: "#2979ff",
              marginRight: "10px",
            }}
          >
            {open ? <FaAngleDoubleLeft /> : <FaAngleDoubleRight />}
          </button>
          {open && (
            <h2 style={{ fontSize: "1rem", margin: 0 }}>
              {user?.roleId === 161
                ? "Super Admin"
                : societies[0]?.descn || "Agent"}
            </h2>
          )}
        </div>

        {/* Menu */}
        <div style={{ flexGrow: 1, overflowY: "auto", padding: "10px" }}>
          {menuItems.map((item, i) => (
            <NavLink
              key={i}
              to={item.to}
              onClick={() => isMobile && setOpen(false)}
              style={({ isActive }) => ({
                ...menuItemStyle,
                ...(isActive ? activeStyle : {}),
                textDecoration: "none",
                color: "inherit",
              })}
            >
              <div style={iconStyle}>{item.icon}</div>
              {open && <span>{item.label}</span>}
            </NavLink>
          ))}
        </div>
      </div>
    </>
  );
};

export default Sidebar;
