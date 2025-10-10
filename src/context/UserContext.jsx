
// //updated 
// // context/UserContext.js
// import React, { createContext, useState, useEffect } from "react";
// import {
//   GetSocietyByIdApi,
//   GetBuildingApi,
//   GetWingApi,
//   GetPropertyApi,
// } from "../APICall/APIService";

// // Create context
// export const UserContext = createContext();

// // Role configuration
// export const roleConfig = {
//   UROWNER: { requiresFlat: true, requiresSociety: true, api: "CREATE_APPKEY" },
//   URMEMBER: { requiresFlat: true, requiresSociety: true, api: "CREATE_APPKEY" },
//   URTENANT: { requiresFlat: true, requiresSociety: true, api: "CREATE_APPKEY" },
//   URCHAIRMAN: { requiresFlat: true, requiresSociety: true, api: "CREATE_APPKEY" },
//   URSECRETARY: { requiresFlat: true, requiresSociety: true, api: "CREATE_APPKEY" },
//   URSTAFF: { requiresFlat: true, requiresSociety: true, api: "CREATE_APPKEY" },
//   URGUARD: { requiresFlat: true, requiresSociety: true, api: "CREATE_APPKEY" },
//   URADMIN: { requiresFlat: false, requiresSociety: true, api: "CREATE_APPKEY" },
//   URBUILDER: { requiresFlat: false, requiresSociety: false, api: "CREATE_USER_WITH_APPKEY" },
//   URSUPADM: { requiresFlat: false, requiresSociety: false, api: "CREATE_USER_WITH_APPKEY" },
// };

// export const UserProvider = ({ children }) => {
//   const [user, setUserState] = useState(null);
//   const [society, setSociety] = useState(null);
//   const [buildings, setBuildings] = useState([]);
//   const [flats, setFlats] = useState([]);

//   // Save user and fetch related data
//   const setUser = async (newUser) => {
//     try {
//       setUserState(newUser);
//       localStorage.setItem("user_details", JSON.stringify(newUser));

//       // Case 1: Member → tied to flat
//       if (newUser?.memberId) {
//         const propertyRes = await GetPropertyApi(newUser.memberId);
//         if (propertyRes?.Success && propertyRes.Data?.length > 0) {
//           const propertyData = propertyRes.Data;
//           setFlats(propertyData);
//           localStorage.setItem("property_details", JSON.stringify(propertyData));
//         }
//       } else {
//         // Case 2: Non-member (Admin, Security, Builder, etc.)
//         const societyId = newUser?.societyId || newUser?.society_id;

//         if (societyId) {
//           // Fetch society
//           const res = await GetSocietyByIdApi(societyId);
//           if (res?.Success) {
//             const societyData = res?.Data?.[0] || null;
//             setSociety(societyData);
//             if (societyData) {
//               localStorage.setItem("society_details", JSON.stringify(societyData));
//             }
//           }

//           // Fetch buildings
//           const buildingRes = await GetBuildingApi(societyId);
//           if (buildingRes?.Success) {
//             setBuildings(buildingRes?.Data || []);
//             localStorage.setItem("building_details", JSON.stringify(buildingRes.Data));
//           }

//           // Fetch wings/flats if buildingId is present
//           if (newUser?.buildingId) {
//             const wingRes = await GetWingApi(newUser.buildingId);
//             if (wingRes?.Success) {
//               setFlats(wingRes?.Data || []);
//               localStorage.setItem("flat_details", JSON.stringify(wingRes.Data));
//             }
//           }
//         }
//       }
//     } catch (err) {
//       console.error("❌ Error saving user:", err);
//     }
//   };

//   // Load from localStorage on app start
//   useEffect(() => {
//     try {
//       const storedUser = localStorage.getItem("user_details");
//       const storedSociety = localStorage.getItem("society_details");
//       const storedBuildings = localStorage.getItem("building_details");
//       const storedFlats = localStorage.getItem("flat_details");
//       const storedProperty = localStorage.getItem("property_details");

//       if (storedUser) setUserState(JSON.parse(storedUser));
//       if (storedSociety) setSociety(JSON.parse(storedSociety));
//       if (storedBuildings) setBuildings(JSON.parse(storedBuildings));
//       if (storedFlats) setFlats(JSON.parse(storedFlats));
//       if (storedProperty) setFlats(JSON.parse(storedProperty)); // overwrite if member
//     } catch (err) {
//       console.error("❌ Error loading storage:", err);
//     }
//   }, []);

//   return (
//     <UserContext.Provider
//       value={{
//         user,
//         setUser,
//         society,
//         setSociety,
//         buildings,
//         setBuildings,
//         flats,
//         setFlats,
//         roleConfig, // expose roleConfig for components
//       }}
//     >
//       {children}
//     </UserContext.Provider>
//   );
// };

// context/UserContext.js // create account faild hot ahe check kr code 
import React, { createContext, useState, useEffect } from "react";
import {
  GetSocietyByIdApi,
  GetBuildingApi,
  GetWingApi,
  GetPropertyApi,
} from "../APICall/APIService";
import axios from "axios";

export const UserContext = createContext();

const BASEURL = "https://housingsociety.sutradhar.tech/dev/backend/api/v1/";
const GET_COMMON_MASTER_BY_METHOD = `${BASEURL}getcommonmasterbymethod/`;

export const UserProvider = ({ children }) => {
  const [user, setUserState] = useState(null);
  const [society, setSociety] = useState(null);
  const [buildings, setBuildings] = useState([]);
  const [flats, setFlats] = useState([]);
  const [roles, setRoles] = useState([]); // dynamic role list

  // Fetch Role Master from API
  const fetchRoles = async () => {
    try {
      const res = await axios.post(GET_COMMON_MASTER_BY_METHOD, {
        method: "UserRole",
      });
      if (res?.data?.Success && Array.isArray(res.data.Data)) {
        setRoles(res.data.Data);
        localStorage.setItem("role_master", JSON.stringify(res.data.Data));
      }
    } catch (err) {
      console.error("❌ Error fetching roles:", err);
    }
  };

  // Save user and fetch related data
  const setUser = async (newUser) => {
    try {
      setUserState(newUser);
      localStorage.setItem("user_details", JSON.stringify(newUser));

      // Case 1: Member → tied to flat
      if (newUser?.memberId) {
        const propertyRes = await GetPropertyApi(newUser.memberId);
        if (propertyRes?.Success && propertyRes.Data?.length > 0) {
          const propertyData = propertyRes.Data;
          setFlats(propertyData);
          localStorage.setItem("property_details", JSON.stringify(propertyData));
        }
      } else {
        // Case 2: Non-member (Admin, Security, Builder, etc.)
        const societyId = newUser?.societyId || newUser?.society_id;

        if (societyId) {
          // Fetch society
          const res = await GetSocietyByIdApi(societyId);
          if (res?.Success) {
            const societyData = res?.Data?.[0] || null;
            setSociety(societyData);
            if (societyData) {
              localStorage.setItem("society_details", JSON.stringify(societyData));
            }
          }

          // Fetch buildings
          const buildingRes = await GetBuildingApi(societyId);
          if (buildingRes?.Success) {
            setBuildings(buildingRes?.Data || []);
            localStorage.setItem("building_details", JSON.stringify(buildingRes.Data));
          }

          // Fetch wings/flats if buildingId is present
          if (newUser?.buildingId) {
            const wingRes = await GetWingApi(newUser.buildingId);
            if (wingRes?.Success) {
              setFlats(wingRes?.Data || []);
              localStorage.setItem("flat_details", JSON.stringify(wingRes.Data));
            }
          }
        }
      }
    } catch (err) {
      console.error("❌ Error saving user:", err);
    }
  };

  // Load from localStorage on app start
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user_details");
      const storedSociety = localStorage.getItem("society_details");
      const storedBuildings = localStorage.getItem("building_details");
      const storedFlats = localStorage.getItem("flat_details");
      const storedProperty = localStorage.getItem("property_details");
      const storedRoles = localStorage.getItem("role_master");

      if (storedUser) setUserState(JSON.parse(storedUser));
      if (storedSociety) setSociety(JSON.parse(storedSociety));
      if (storedBuildings) setBuildings(JSON.parse(storedBuildings));
      if (storedFlats) setFlats(JSON.parse(storedFlats));
      if (storedProperty) setFlats(JSON.parse(storedProperty)); // overwrite if member
      if (storedRoles) setRoles(JSON.parse(storedRoles));
    } catch (err) {
      console.error("❌ Error loading storage:", err);
    }

    // Always fetch fresh roles on startup
    fetchRoles();
  }, []);

  return (
    <UserContext.Provider
      value={{
        user,
        setUser,
        society,
        setSociety,
        buildings,
        setBuildings,
        flats,
        setFlats,
        roles, // ✅ now available everywhere
      }}
    >
      {children}
    </UserContext.Provider>
  );
};
