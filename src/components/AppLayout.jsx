

// import React from "react";
// import { Box } from "@mui/material";
// import { Outlet } from "react-router-dom";
// import Sidebar from "../components/Sidebar";
// import Topbar from "../components/Topbar";

// const AppLayout = () => {
//   return (
//     <Box sx={{ display: "flex", height: "100vh", overflow: "hidden" }}>
//       {/* Sidebar */}
//       <Sidebar />

//       {/* Main Content */}
//       <Box sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
//         {/* Topbar */}
//         <Box sx={{ position: "sticky", top: 0, zIndex: 1100 }}>
//           <Topbar />
//         </Box>

//         {/* Page content */}
//         <Box
//           sx={{
//             flex: 1,
//             backgroundColor: "#f5f5f5",
//             display: "flex",
//             justifyContent: "flex-start", // start from left
//             alignItems: "flex-start",     // start from top
//             overflow: "auto",             // vertical scroll if needed
//             padding: 0,                   // no padding
//             margin: 0,                    // no margin
//             width: "100%",                // full width
//             height: "100%",
//           }}
//         >
//           <Outlet />
//         </Box>
//       </Box>
//     </Box>
//   );
// };

// export default AppLayout;



// import React, { useState } from "react";
// import { Box, useMediaQuery } from "@mui/material";
// import { Outlet } from "react-router-dom";
// import Sidebar from "../components/Sidebar";
// import Topbar from "../components/Topbar";

// const AppLayout = () => {
//   const isMobile = useMediaQuery("(max-width:768px)");
//   const [open, setOpen] = useState(!isMobile); // mobile वर सुरुवातीला बंद

//   return (
//     <Box sx={{ display: "flex", height: "100vh", overflow: "hidden" }}>
//       {/* Sidebar */}
//       <Sidebar open={open} setOpen={setOpen} isMobile={isMobile} />

//       {/* Main Content */}
//       <Box sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
//         {/* Topbar */}
//         <Box sx={{ position: "sticky", top: 0, zIndex: 1100 }}>
//           <Topbar toggleSidebar={() => setOpen(!open)} />
//         </Box>

//         {/* Page content */}
//         <Box
//           sx={{
//             flex: 1,
//             backgroundColor: "#f5f5f5",
//             display: "flex",
//             justifyContent: "flex-start",
//             alignItems: "flex-start",
//             overflowY: "auto",
//             padding: isMobile ? "8px" : "16px",
//             width: "100%",
//           }}
//         >
//           <Outlet />
//         </Box>
//       </Box>
//     </Box>
//   );
// };

// export default AppLayout;


import React, { useState } from "react";
import { Box, useMediaQuery } from "@mui/material";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

const AppLayout = () => {
  const isMobile = useMediaQuery("(max-width:768px)");
  const [open, setOpen] = useState(!isMobile);

  return (
    <Box sx={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <Sidebar open={open} setOpen={setOpen} isMobile={isMobile} />

      <Box sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Box sx={{ position: "sticky", top: 0, zIndex: 1100 }}>
          <Topbar toggleSidebar={() => setOpen(!open)} isMobile={isMobile} />
        </Box>

        <Box sx={{ flex: 1, backgroundColor: "#f5f5f5", overflowY: "auto", p: isMobile ? 1 : 2 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default AppLayout;
