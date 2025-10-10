
// import React, { useEffect, useState, useContext } from "react";
// import {
//   LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
// } from "recharts";
// import { GetSocietiesApi } from "../APICall/APIService";
// import { UserContext } from "../context/UserContext";

// const Dashboard = () => {
//   const { user } = useContext(UserContext);
//   const [societies, setSocieties] = useState([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const fetchSocieties = async () => {
//       try {
//         const res = await GetSocietiesApi({});
//         if (res?.Success && res.Data) {
//           let societyData = res.Data;
//           // Super Admin sees all societies, others see only their own
//           if (user && user.roleId !== 161) {
//             societyData = societyData.filter(s => s.society_id === user.societyId);
//           }
//           setSocieties(societyData);
//         }
//       } catch (error) {
//         console.error(error);
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchSocieties();
//   }, [user]);

//   // Dummy growth data
//   const societyData = [
//     { name: "Jan", societies: 12 },
//     { name: "Feb", societies: 15 },
//     { name: "Mar", societies: 20 },
//     { name: "Apr", societies: 24 },
//     { name: "May", societies: 28 },
//     { name: "Jun", societies: 32 },
//   ];

//   const memberData = [
//     { name: "Jan", members: 1200 },
//     { name: "Feb", members: 1500 },
//     { name: "Mar", members: 1920 },
//     { name: "Apr", members: 2300 },
//     { name: "May", members: 2800 },
//     { name: "Jun", members: 3400 },
//   ];

//   if (loading) return <p>Loading dashboard...</p>;

//   // Calculate counts
//   const totalSocieties = societies.length;
//   const activeSocieties = societies.filter(s => s.active).length;
//   const pendingVerification = societies.filter(s => !s.active).length;
//   const totalMembers = societies.reduce((sum, s) => sum + (s.members || 0), 0);

//   return (
//     <div style={styles.container}>
//       {/* <div>
//         <h1 style={styles.heading}>Welcome back, Agent</h1>
//         <p style={styles.subHeading}>
//           Here's what's happening with your societies today.
//         </p>
//       </div> */}
//       <div>
//   <h1 style={styles.heading}>
//     Welcome back, {user?.roleId === 161 ? "Super Admin" : (societies[0]?.descn || "Agent")}
//   </h1>
//   <p style={styles.subHeading}>
//     Here's what's happening with your societies today.
//   </p>
// </div>


//       {/* Stats Cards */}
//       <div style={styles.cardRow}>
//         <div style={styles.card}>
//           <h2 style={styles.cardTitle}>Total Societies</h2>
//           <p style={styles.cardValue}>{totalSocieties}</p>
//         </div>
//         <div style={styles.card}>
//           <h2 style={styles.cardTitle}>Active Societies</h2>
//           <p style={styles.cardValue}>{activeSocieties}</p>
//         </div>
//         <div style={styles.card}>
//           <h2 style={styles.cardTitle}>Pending Verification</h2>
//           <p style={styles.cardValue}>{pendingVerification}</p>
//         </div>
//         <div style={styles.card}>
//           <h2 style={styles.cardTitle}>Total Members</h2>
//           <p style={styles.cardValue}>{totalMembers}</p>
//         </div>
//       </div>

//       {/* Charts */}
//       <div style={styles.chartRow}>
//         <div style={styles.chartCard}>
//           <h3 style={styles.chartTitle}>Society Registration Growth</h3>
//           <ResponsiveContainer width="100%" height={200}>
//             <LineChart data={societyData}>
//               <CartesianGrid strokeDasharray="3 3" />
//               <XAxis dataKey="name" />
//               <YAxis />
//               <Tooltip />
//               <Line type="monotone" dataKey="societies" stroke="#2563eb" strokeWidth={2} />
//             </LineChart>
//           </ResponsiveContainer>
//         </div>

//         <div style={styles.chartCard}>
//           <h3 style={styles.chartTitle}>Member Growth</h3>
//           <ResponsiveContainer width="100%" height={200}>
//             <LineChart data={memberData}>
//               <CartesianGrid strokeDasharray="3 3" />
//               <XAxis dataKey="name" />
//               <YAxis />
//               <Tooltip />
//               <Line type="monotone" dataKey="members" stroke="#10b981" strokeWidth={2} />
//             </LineChart>
//           </ResponsiveContainer>
//         </div>
//       </div>

//       {/* Recently Registered Societies */}
//       <div style={styles.section}>
//         <div style={styles.sectionHeader}>
//           <h3 style={styles.chartTitle}>Recently Registered</h3>
//         </div>
//         <div style={styles.recentGrid}>
//           {societies.slice(0, 4).map((s, i) => (
//             <div key={i} style={styles.recentCard}>
//               <h4 style={styles.recentTitle}>{s.descn}</h4>
//               <p style={styles.recentLocation}>{s.city}, {s.state}</p>
//               <p style={styles.recentInfo}>
//                 <strong>{s.flats || 0}</strong> flats •{" "}
//                 <strong>{s.members || 0}</strong> members
//               </p>
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Dashboard;
// const styles = {
//   container: {
//     height: "92vh", // Full screen fix
//     display: "flex",
//     flexDirection: "column",
//     gap: "10px",
//     padding: "0px 20px",
//     background: "#f9fafb",
//     fontFamily: "Arial, sans-serif",
//     boxSizing: "border-box",
//     width: "100%",
//   },
//   heading: { fontSize: "20px", fontWeight: "bold" },
//   subHeading: { color: "#6b7280",  },

//   // Cards Row (20%)
//   cardRow: {
//     display: "flex",
//     justifyContent: "space-between",
//     gap: "12px",
//     flex: "0 0 8%", // fixed 20% height
//   },
//   card: {
//     flex: 1,
//     background: "white",
//     padding: "10px",
//     borderRadius: "10px",
//     boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
//     minWidth: "140px",
//     display: "flex",
//     flexDirection: "column",
//     justifyContent: "center",
//   },
//   cardTitle: { color: "#6b7280", fontSize: "13px" },
//   cardValue: { fontSize: "18px", fontWeight: "bold", margin: "4px 0" },
//   cardChange: { fontSize: "12px" },

//   // Charts Row (20%)
//   chartRow: {
//     display: "flex",
//     gap: "12px",
//     flex: "0 0 17%", // fixed 20% height
//   },
//   chartCard: {
//     flex: 1,
//     background: "white",
//     padding: "8px",
//     borderRadius: "10px",
//     boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
//     display: "flex",
//     flexDirection: "column",
//   },
//   chartTitle: { fontWeight: "600", fontSize: "14px", marginBottom: "4px" },

//   // Recently Registered (20%)
//   section: {
//     flex: "0 0 20%", // fixed 20% height
//     background: "white",
//     padding: "10px",
//     borderRadius: "10px",
//     boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
//     display: "flex",
//     flexDirection: "column",
//   },
//   sectionHeader: {
//     display: "flex",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: "4px",
//   },
//   viewAll: {
//     background: "none",
//     border: "none",
//     color: "#2563eb",
//     fontSize: "13px",
//     cursor: "pointer",
//   },
//   recentGrid: {
//     display: "flex",
//     gap: "8px",
//     flex: 1, // fill remaining height
//   },
//   recentCard: {
//     flex: 1,
//     border: "1px solid #e5e7eb",
//     padding: "6px",
//     borderRadius: "8px",
//     transition: "all 0.2s",
//     fontSize: "12px",
//   },
//   recentTitle: { fontWeight: "600", fontSize: "13px" },
//   recentLocation: { color: "#6b7280", fontSize: "12px" },
//   recentInfo: { fontSize: "12px", marginTop: "4px" },
// };


import React, { useEffect, useState, useContext } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { GetSocietiesApi } from "../APICall/APIService";
import { UserContext } from "../context/UserContext";

const Dashboard = () => {
  const { user } = useContext(UserContext);
  const [societies, setSocieties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSocieties = async () => {
      try {
        const res = await GetSocietiesApi({});
        if (res?.Success && res.Data) {
          let societyData = res.Data;
          if (user && user.roleId !== 161) {
            societyData = societyData.filter(
              (s) => s.society_id === user.societyId
            );
          }
          setSocieties(societyData);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchSocieties();
  }, [user]);

  // Dummy growth data
  const societyData = [
    { name: "Jan", societies: 12 },
    { name: "Feb", societies: 15 },
    { name: "Mar", societies: 20 },
    { name: "Apr", societies: 24 },
    { name: "May", societies: 28 },
    { name: "Jun", societies: 32 },
  ];

  const memberData = [
    { name: "Jan", members: 1200 },
    { name: "Feb", members: 1500 },
    { name: "Mar", members: 1920 },
    { name: "Apr", members: 2300 },
    { name: "May", members: 2800 },
    { name: "Jun", members: 3400 },
  ];

  if (loading) return <p>Loading dashboard...</p>;

  // Calculate counts
  const totalSocieties = societies.length;
  const activeSocieties = societies.filter((s) => s.active).length;
  const pendingVerification = societies.filter((s) => !s.active).length;
  const totalMembers = societies.reduce((sum, s) => sum + (s.members || 0), 0);

  return (
    <div style={styles.container}>
      <div>
        <h1 style={styles.heading}>
          Welcome back,{" "}
          {user?.roleId === 161
            ? "Super Admin"
            : societies[0]?.descn || "Agent"}
        </h1>
        <p style={styles.subHeading}>
          Here's what's happening with your societies today.
        </p>
      </div>

      {/* Stats Cards */}
      <div style={styles.cardRow}>
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Total Societies</h2>
          <p style={styles.cardValue}>{totalSocieties}</p>
        </div>
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Active Societies</h2>
          <p style={styles.cardValue}>{activeSocieties}</p>
        </div>
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Pending Verification</h2>
          <p style={styles.cardValue}>{pendingVerification}</p>
        </div>
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Total Members</h2>
          <p style={styles.cardValue}>{totalMembers}</p>
        </div>
      </div>

      {/* Charts */}
      <div style={styles.chartRow}>
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Society Registration Growth</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={societyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="societies"
                stroke="#2563eb"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Member Growth</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={memberData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="members"
                stroke="#10b981"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recently Registered Societies */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <h3 style={styles.chartTitle}>Recently Registered</h3>
        </div>
        <div style={styles.recentGrid}>
          {societies.slice(0, 4).map((s, i) => (
            <div key={i} style={styles.recentCard}>
              <h4 style={styles.recentTitle}>{s.descn}</h4>
              <p style={styles.recentLocation}>
                {s.city}, {s.state}
              </p>
              <p style={styles.recentInfo}>
                <strong>{s.flats || 0}</strong> flats •{" "}
                <strong>{s.members || 0}</strong> members
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

const styles = {
  container: {
    minHeight: "100%",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    padding: "10px",
    background: "#f9fafb",
    fontFamily: "Arial, sans-serif",
    width: "100%",
    boxSizing: "border-box",
  },
  heading: { fontSize: "20px", fontWeight: "bold" },
  subHeading: { color: "#6b7280" },

  // Stats Cards
  cardRow: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap", // ✅ mobile वर wrap
  },
  card: {
    flex: "1 1 200px",
    background: "white",
    padding: "12px",
    borderRadius: "10px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  cardTitle: { color: "#6b7280", fontSize: "13px" },
  cardValue: { fontSize: "18px", fontWeight: "bold", margin: "4px 0" },

  // Charts
  chartRow: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap", // ✅ mobile वर wrap
  },
  chartCard: {
    flex: "1 1 300px",
    background: "white",
    padding: "10px",
    borderRadius: "10px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  chartTitle: { fontWeight: "600", fontSize: "14px", marginBottom: "6px" },

  // Recently Registered
  section: {
    background: "white",
    padding: "12px",
    borderRadius: "10px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    display: "flex",
    flexDirection: "column",
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "6px",
  },
  recentGrid: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap", // ✅ responsive
  },
  recentCard: {
    flex: "1 1 160px",
    border: "1px solid #e5e7eb",
    padding: "8px",
    borderRadius: "8px",
    fontSize: "12px",
  },
  recentTitle: { fontWeight: "600", fontSize: "13px" },
  recentLocation: { color: "#6b7280", fontSize: "12px" },
  recentInfo: { fontSize: "12px", marginTop: "4px" },
};
