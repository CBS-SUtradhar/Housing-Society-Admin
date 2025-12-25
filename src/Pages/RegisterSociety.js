

import React, { useState, useEffect } from "react";
import {
  AppSocietyApi,
  GetBuildingApi,
  AddBuildingApi,
  AddWingApi,
  GetWingApi,
  getCommonMasterApi
} from "../APICall/APIService";
import { SocietyAdminInvitationApi } from "../APICall/APICall";

const flatPatternOptions = ["1RK", "1BHK", "2BHK", "3BHK"];

function RegisterSociety() {
  const [formData, setFormData] = useState({
    descn: "",
    registration_number: "",
    typeofsociety: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    year_built: "",
    document: null,
    registrationcertificate: null,
    pancard: null,
    noc: null,
    photo: null,
    logo: null,
    society_id: null,
    adminName: "",
    adminMobile: "",
    adminEmail: "",
    adminRole: "159", // Default admin role
    appcode: "MYAPP001",
  });

  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [buildings, setBuildings] = useState([]);

  // Fetch roles
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const res = await getCommonMasterApi("UserRole");
        if (res.Success && Array.isArray(res.Data)) {
          setRoles(res.Data);
          if (!formData.adminRole && res.Data[0]) {
            setFormData(prev => ({ ...prev, adminRole: res.Data[0].recno }));
          }
        }
      } catch (err) {
        console.error("❌ Roles API error:", err);
      }
    };
    fetchRoles();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData({ ...formData, [name]: files ? files[0] : value });
  };

  const handleBuildingChange = (index, key, value) => {
    const updated = [...buildings];
    updated[index][key] = value;
    setBuildings(updated);
  };

  const handleWingChange = (buildingIndex, wingIndex, key, value) => {
    const updated = [...buildings];
    if (key === "flatNumbers" && typeof value === "string") {
      updated[buildingIndex].wings[wingIndex][key] = value.split(",").map(f => f.trim());
    } else {
      updated[buildingIndex].wings[wingIndex][key] = value;
    }
    setBuildings(updated);
  };

  const addBuilding = () => {
    setBuildings(prev => [
      ...prev,
      {
        id: null,
        name: "",
        saved: false,
        wingsEnabled: true,
        wings: [{ id: null, name: "", flatPerFloor: 0, flatPattern: "", flatNumbers: [], saved: false }]
      }
    ]);
  };

  const addWing = (buildingIndex) => {
    const updated = [...buildings];
    updated[buildingIndex].wings.push({ id: null, name: "", flatPerFloor: 0, flatPattern: "", flatNumbers: [], saved: false });
    setBuildings(updated);
  };

  // Fetch buildings & wings
  useEffect(() => {
    const fetchBuildingsAndWings = async () => {
      if (!formData.society_id) return;
      try {
        const buildingRes = await GetBuildingApi({ societyId: formData.society_id });
        if (!buildingRes?.data) return;

        const formatted = await Promise.all(buildingRes.data.map(async b => {
          const wingsRes = await GetWingApi({ societyId: formData.society_id, buildingId: b.id });
          return {
            id: b.id,
            name: b.name || b.building_name,
            saved: true,
            wingsEnabled: wingsRes?.data?.length > 0,
            wings: wingsRes?.data?.map(w => ({
              id: w.id || w.wing_id,
              name: w.name || w.wingname,
              flatPerFloor: w.flatPerFloor || w.flat_per_floor || 0,
              flatPattern: w.flatPattern || w.flat_pattern || "",
              flatNumbers: w.flatNumbers || (w.flat_numbers ? JSON.parse(w.flat_numbers) : []),
              saved: true,
            })) || [],
          };
        }));
        setBuildings(formatted);
      } catch (err) {
        console.error("❌ Error fetching buildings/wings:", err);
      }
    };
    fetchBuildingsAndWings();
  }, [formData.society_id]);

  // Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Save Society
      const payload = {
        societyName: formData.descn,
        registrationNumber: formData.registration_number,
        typeOfSociety: formData.typeofsociety,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
        establishmentDate: formData.year_built,
        document: formData.document,
        registrationcertificate: formData.registrationcertificate,
        pancard: formData.pancard,
        noc: formData.noc,
        photo: formData.photo,
        logo: formData.logo,
      };
      const societyRes = await AppSocietyApi(payload);
      const societyId = societyRes?.societyId || societyRes?.data?.society_id || societyRes?.data?.id;
      if (!societyId) throw new Error("Society ID missing");
      setFormData(prev => ({ ...prev, society_id: societyId }));

      // Save buildings & wings
      for (let i = 0; i < buildings.length; i++) {
        const building = buildings[i];
        if (!building.name.trim()) continue;
        if (!building.saved) {
          const bRes = await AddBuildingApi({ societyId, buildingName: building.name });
          building.id = bRes?.buildingId || bRes?.data?.buildingId || bRes?.data?.id;
          building.saved = true;
        }
        if (building.wingsEnabled && building.wings?.length) {
          for (let j = 0; j < building.wings.length; j++) {
            const wing = building.wings[j];
            if (!wing.name.trim() || wing.saved) continue;
            await AddWingApi({
              societyId,
              buildingId: building.id,
              wingName: wing.name,
              flatPerFloor: wing.flatPerFloor,
              flatPattern: wing.flatPattern,
              flatNumbers: wing.flatNumbers,
            });
            wing.saved = true;
          }
        }
      }

      // Admin invitation
      const adminPayload = {
        descn: formData.adminName,
        email: formData.adminEmail,
        mobile: formData.adminMobile,
        society_id: Number(societyId),
        userrole_id: Number(formData.adminRole),
        appcode: formData.appcode,
      };
      await SocietyAdminInvitationApi(adminPayload);
      alert("✅ Society + Buildings + Wings + Admin registered successfully!");
    } catch (err) {
      console.error("❌ Registration failed:", err);
      alert("❌ Registration failed. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Society Registration</h2>
      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.twoColumns}>
          <input type="text" name="descn" value={formData.descn} onChange={handleChange} placeholder="Society Name" style={styles.input} required />
          <input type="text" name="registration_number" value={formData.registration_number} onChange={handleChange} placeholder="Registration Number" style={styles.input} required />
          <input type="text" name="year_built" value={formData.year_built} onChange={handleChange} placeholder="Year Built" style={styles.input} />
          <select name="typeofsociety" value={formData.typeofsociety} onChange={handleChange} style={styles.input} required>
            <option value="">-- Select Society Type --</option>
            <option value="Residential">Residential</option>
            <option value="Commercial">Commercial</option>
          </select>
          <input type="text" name="city" value={formData.city} onChange={handleChange} placeholder="City" style={styles.input} required />
          <input type="text" name="state" value={formData.state} onChange={handleChange} placeholder="State" style={styles.input} required />
          <input type="number" name="pincode" value={formData.pincode} onChange={handleChange} placeholder="Pin Code" style={styles.input} required />
        </div>
        <textarea name="address" value={formData.address} onChange={handleChange} placeholder="Address" style={{ ...styles.input, height: 40 }} required />

        <h3 style={styles.subTitle}>Society Admin Details</h3>
        <div style={styles.twoColumns}>
          <input type="text" name="adminName" value={formData.adminName} onChange={handleChange} placeholder="Admin Name" style={styles.input} required />
          <input type="text" name="adminMobile" value={formData.adminMobile} onChange={handleChange} placeholder="Admin Mobile" style={styles.input} required />
        </div>
        <div style={styles.twoColumns}>
          <input type="email" name="adminEmail" value={formData.adminEmail} onChange={handleChange} placeholder="Admin Email" style={styles.input} required />
          <select
            name="adminRole"
            value={formData.adminRole}
            onChange={handleChange}
            style={{ ...styles.input, backgroundColor: "#e9ecef", cursor: "not-allowed" }}
            disabled
            required
          >
            <option value="159">Admin</option>
          </select>
        </div>

        <h3 style={styles.subTitle}>Buildings & Wings</h3>
        {buildings.map((building, i) => (
          <div key={i} style={styles.buildingCard}>
            <input placeholder="Building Name" value={building.name} onChange={(e) => handleBuildingChange(i, "name", e.target.value)} style={styles.input} />
            <button type="button" onClick={() => addWing(i)} style={styles.addBtn}>+ Add Wing</button>
            {building.wings.map((wing, j) => (
              <div key={j} style={styles.wingContainer}>
                <div style={styles.twoColumns}>
                  <input placeholder="Wing Name" value={wing.name} onChange={(e) => handleWingChange(i, j, "name", e.target.value)} style={styles.input} />
                  <input placeholder="Flats per floor" value={wing.flatPerFloor} onChange={(e) => handleWingChange(i, j, "flatPerFloor", e.target.value)} style={styles.input} />
                </div>
                <div style={styles.twoColumns}>
                  <select value={wing.flatPattern} onChange={(e) => handleWingChange(i, j, "flatPattern", e.target.value)} style={styles.input}>
                    <option value="">Flat Pattern</option>
                    {flatPatternOptions.map(f => (<option key={f} value={f}>{f}</option>))}
                  </select>
                  <input placeholder="Flat Numbers comma separated" value={wing.flatNumbers.join(",")} onChange={(e) => handleWingChange(i, j, "flatNumbers", e.target.value)} style={styles.input} />
                </div>
              </div>
            ))}
          </div>
        ))}
        <button type="button" onClick={addBuilding} style={styles.addBtn}>+ Add Building</button>
        <button type="submit" style={styles.submitBtn} disabled={loading}>{loading ? "Submitting..." : "Register Society"}</button>
      </form>
    </div>
  );
}

const styles = {
  container: {
    width: "99%",
    maxWidth: 1200,
    margin: "10px auto",
    padding: "20px",
    background: "#fdfdfd",
    borderRadius: 16,
    boxShadow: "0 12px 25px rgba(0,0,0,0.12)",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  },
  title: { fontSize: 25, fontWeight: "700", marginBottom: 10, color: "#0d6efd", textAlign: "center" },
  subTitle: { fontSize: 22, fontWeight: "600", marginTop: 25, marginBottom: 15, color: "#333" },
  form: { display: "flex", flexDirection: "column", gap: 15 },
  twoColumns: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    columnGap: 20,
    rowGap: 15,
  },
  input: {
    padding: "12px",
    border: "1px solid #ccc",
    borderRadius: 10,
    fontSize: 15,
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
    backgroundColor: "#fafafa",
    transition: "0.3s",
  },
  submitBtn: { padding: 16, marginTop: 20, background: "#0d6efd", color: "#fff", border: "none", borderRadius: 10, fontSize: 16, fontWeight: "600", cursor: "pointer", transition: "0.3s" },
  buildingCard: { border: "1px solid #e0e0e0", borderRadius: 12, padding: 25, marginBottom: 20, background: "#fff", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" },
  wingContainer: { marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 20, rowGap: 12 },
  addBtn: { padding: "10px 16px", background: "#198754", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", marginTop: 10, width: "fit-content", fontWeight: "500", transition: "0.3s" },
};

export default RegisterSociety;









// import React, { useState, useEffect } from "react";
// import {
//   AppSocietyApi,
//   GetBuildingApi,
//   AddBuildingApi,
//   GetWingApi,
//   AddWingApi,
//   getCommonMasterApi,
// } from"../APICall/APIService";
// import { SocietyAdminInvitationApi } from "../APICall/APICall";

// // sutra-library imports
// import { TextInput, NumberInput, DateInput, CBSDropdown } from "sutra-library";
// import {  } from "../APICall/APIService";

// const flatPatternOptions = ["1RK", "1BHK", "2BHK", "3BHK"];

// function RegisterSociety() {
//   const [formData, setFormData] = useState({
//     descn: "",
//     registration_number: "",
//     typeofsociety: "",
//     address: "",
//     city: "",
//     state: "",
//     pincode: "",
//     year_built: "",
//     society_id: null,
//     adminName: "",
//     adminMobile: "",
//     adminEmail: "",
//     adminRole: "",
//     appcode: "MYAPP001",
//   });

//   const [roles, setRoles] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [buildings, setBuildings] = useState([]);

//   // Fetch roles
//   useEffect(() => {
//     const fetchRoles = async () => {
//       try {
//         const res = await getCommonMasterApi("UserRole");
//         if (res.Success && Array.isArray(res.Data)) {
//           setRoles(res.Data);
//           setFormData((prev) => ({
//             ...prev,
//             adminRole: res.Data[0]?.recno || "",
//           }));
//         }
//       } catch (err) {
//         console.error("❌ Roles API error:", err);
//       }
//     };
//     fetchRoles();
//   }, []);

//   const handleChange = (key, value) => {
//     setFormData((prev) => ({ ...prev, [key]: value }));
//   };

//   const handleBuildingChange = (index, key, value) => {
//     const updated = [...buildings];
//     updated[index][key] = value;
//     setBuildings(updated);
//   };

//   const handleWingChange = (buildingIndex, wingIndex, key, value) => {
//     const updated = [...buildings];
//     if (key === "flatNumbers" && typeof value === "string") {
//       updated[buildingIndex].wings[wingIndex][key] = value
//         .split(",")
//         .map((f) => f.trim());
//     } else {
//       updated[buildingIndex].wings[wingIndex][key] = value;
//     }
//     setBuildings(updated);
//   };

//   const addBuilding = () => {
//     setBuildings((prev) => [
//       ...prev,
//       {
//         id: null,
//         name: "",
//         saved: false,
//         wingsEnabled: true,
//         wings: [
//           {
//             id: null,
//             name: "",
//             flatPerFloor: 0,
//             flatPattern: "",
//             flatNumbers: [],
//             saved: false,
//           },
//         ],
//       },
//     ]);
//   };

//   const addWing = (buildingIndex) => {
//     const updated = [...buildings];
//     updated[buildingIndex].wings.push({
//       id: null,
//       name: "",
//       flatPerFloor: 0,
//       flatPattern: "",
//       flatNumbers: [],
//       saved: false,
//     });
//     setBuildings(updated);
//   };

//   // Fetch buildings & wings
//   useEffect(() => {
//     const fetchBuildingsAndWings = async () => {
//       if (!formData.society_id) return;
//       try {
//         const buildingRes = await GetBuildingApi({
//           societyId: formData.society_id,
//         });
//         if (!buildingRes?.data) return;

//         const formatted = await Promise.all(
//           buildingRes.data.map(async (b) => {
//             const wingsRes = await GetWingApi({
//               societyId: formData.society_id,
//               buildingId: b.id,
//             });
//             return {
//               id: b.id,
//               name: b.name || b.building_name,
//               saved: true,
//               wingsEnabled: wingsRes?.data?.length > 0,
//               wings:
//                 wingsRes?.data?.map((w) => ({
//                   id: w.id || w.wing_id,
//                   name: w.name || w.wingname,
//                   flatPerFloor: w.flatPerFloor || w.flat_per_floor || 0,
//                   flatPattern: w.flatPattern || w.flat_pattern || "",
//                   flatNumbers:
//                     w.flatNumbers ||
//                     (w.flat_numbers ? JSON.parse(w.flat_numbers) : []),
//                   saved: true,
//                 })) || [],
//             };
//           })
//         );
//         setBuildings(formatted);
//       } catch (err) {
//         console.error("❌ Error fetching buildings/wings:", err);
//       }
//     };
//     fetchBuildingsAndWings();
//   }, [formData.society_id]);

//   // Submit
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     try {
//       // Save Society
//       const payload = {
//         societyName: formData.descn,
//         registrationNumber: formData.registration_number,
//         typeOfSociety: formData.typeofsociety,
//         address: formData.address,
//         city: formData.city,
//         state: formData.state,
//         pincode: formData.pincode,
//         establishmentDate: formData.year_built,
//       };
//       const societyRes = await AppSocietyApi(payload);
//       const societyId =
//         societyRes?.societyId ||
//         societyRes?.data?.society_id ||
//         societyRes?.data?.id;
//       if (!societyId) throw new Error("Society ID missing");
//       setFormData((prev) => ({ ...prev, society_id: societyId }));

//       // Save buildings & wings
//       for (let i = 0; i < buildings.length; i++) {
//         const building = buildings[i];
//         if (!building.name.trim()) continue;
//         if (!building.saved) {
//           const bRes = await AddBuildingApi({
//             societyId,
//             buildingName: building.name,
//           });
//           building.id =
//             bRes?.buildingId || bRes?.data?.buildingId || bRes?.data?.id;
//           building.saved = true;
//         }
//         if (building.wingsEnabled && building.wings?.length) {
//           for (let j = 0; j < building.wings.length; j++) {
//             const wing = building.wings[j];
//             if (!wing.name.trim() || wing.saved) continue;
//             await AddWingApi({
//               societyId,
//               buildingId: building.id,
//               wingName: wing.name,
//               flatPerFloor: wing.flatPerFloor,
//               flatPattern: wing.flatPattern,
//               flatNumbers: wing.flatNumbers,
//             });
//             wing.saved = true;
//           }
//         }
//       }

//       // Admin invitation
//       const adminPayload = {
//         descn: formData.adminName,
//         email: formData.adminEmail,
//         mobile: formData.adminMobile,
//         society_id: Number(societyId),
//         userrole_id: 159,
//         appcode: formData.appcode,
//       };
//       await SocietyAdminInvitationApi(adminPayload);
//       alert("✅ Society + Buildings + Wings + Admin registered successfully!");
//     } catch (err) {
//       console.error("❌ Registration failed:", err);
//       alert("❌ Registration failed. Check console for details.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div style={styles.container}>
//       <h2 style={styles.title}>Society Registration</h2>
//       <form onSubmit={handleSubmit} style={styles.form}>
//         <div style={styles.twoColumns}>
//           <TextInput
//             placeholder="Enter Society Name"
//             value={formData.descn}
//             returnValue={(val) => handleChange("descn", val)}
//             customStyle={styles.input}
//           />
//           <TextInput
//             placeholder="Enter Registration Number"
//             value={formData.registration_number}
//             returnValue={(val) => handleChange("registration_number", val)}
//             customStyle={styles.input}
//           />
        

     
// <DateInput
//   displayLabel="Establishment Date"
//   placeholder="Select Establishment Date"
//   calender={true}
//   showError={true}
//   returnValue={(val) => {
//     // val could be a string like "20251007" or an object { value: "20251007" }
//     const dateStr = val?.value || val?.date || val || "";
//     const year = dateStr ? dateStr.toString().substring(0, 4) : "";
//     handleChange("year_built", year); console.log("Selected Year:", year);
//   }}
// />



//          <CBSDropdown
//   placeholder="Select Society Type"
//   id="typeofsociety"
//   optionList={[
//     { recno: "Residential", descn: "Residential" },
//     { recno: "Commercial", descn: "Commercial" },
//   ]}
//   selectionLabel="descn"
//   selectionValue="recno"
//   defaultValue={formData.typeofsociety}
//   returnValue={(val) => handleChange("typeofsociety", val?.value)}
//   customStyle={{
//     ...styles.input,
//     width: "100%",
//     cursor: "pointer",
//     backgroundColor: "#fff",
//   }}
// />

//           <TextInput
//             placeholder="Enter City"
//             value={formData.city}
//             returnValue={(val) => handleChange("city", val)}
//             customStyle={styles.input}
//           />
//           <TextInput
//             placeholder="Enter State"
//             value={formData.state}
//             returnValue={(val) => handleChange("state", val)}
//             customStyle={styles.input}
//           />
//           <NumberInput
//             placeholder="Enter Pin Code"
//             value={formData.pincode}
//             returnValue={(val) => handleChange("pincode", val)}
//             customStyle={styles.input}
//           />
//         </div>

//         <TextInput
//           placeholder="Enter Address"
//           value={formData.address}
//           returnValue={(val) => handleChange("address", val)}
//           customStyle={styles.input}
//         />

//         <h3 style={styles.subTitle}>Society Admin Details</h3>
//         <div style={styles.twoColumns}>
//           <TextInput
//             placeholder="Enter Admin Name"
//             value={formData.adminName}
//             returnValue={(val) => handleChange("adminName", val)}
//             customStyle={styles.input}
//           />
//           <TextInput
//             placeholder="Enter Admin Mobile"
//             value={formData.adminMobile}
//             returnValue={(val) => handleChange("adminMobile", val)}
//             customStyle={styles.input}
//           />
//         </div>
//         <div style={styles.twoColumns}>
//           <TextInput
//             placeholder="Enter Admin Email"
//             value={formData.adminEmail}
//             returnValue={(val) => handleChange("adminEmail", val)}
//             customStyle={styles.input}
//           />
//      <CBSDropdown
     
//       id="adminRole"
//       optionList={[{ recno: 159, descn: "Admin" }]} // 🔹 force Admin option
//       defaultValue={159} // 🔹 default selected
//       selectionLabel="descn"
//       selectionValue="recno"
//       disabled={true} // 🔹 disables dropdown interaction
//       displayLabelAlignment="top"
//       customStyle={{
//         ...styles.input,
//         width: "100%",
//         backgroundColor: "#e9ecef",
//         color: "#000",
//         cursor: "not-allowed",
//         pointerEvents: "none", // 🔹 ensures dropdown never opens
//       }}
//       returnValue={(selected) =>
//         setFormData({ ...formData, adminRole: selected?.value })
//       }
//     />


//         </div>

//         <h3 style={styles.subTitle}>Buildings & Wings</h3>
//         {buildings.map((building, i) => (
//           <div key={i} style={styles.buildingCard}>
//             <TextInput
//               placeholder="Enter Building Name"
//               value={building.name}
//               returnValue={(val) => handleBuildingChange(i, "name", val)}
//               customStyle={styles.input}
//             />
//             <button
//               type="button"
//               onClick={() => addWing(i)}
//               style={styles.addBtn}
//             >
//               + Add Wing
//             </button>
//             {building.wings.map((wing, j) => (
//               <div key={j} style={styles.wingContainer}>
//                 <TextInput
//                   placeholder="Enter Wing Name"
//                   value={wing.name}
//                   returnValue={(val) => handleWingChange(i, j, "name", val)}
//                   customStyle={styles.input}
//                 />
               
//                <CBSDropdown
//   placeholder="Select Flat Pattern"
//   id={`flatPattern-${i}-${j}`}
//   optionList={[
//     { recno: "1 RK", descn: "1 RK" },
//     { recno: "1 BHK", descn: "1 BHK" },
//     { recno: "2 BHK", descn: "2 BHK" },
//     { recno: "3 BHK", descn: "3 BHK" },
//     { recno: "4 BHK", descn: "4 BHK" },
//     { recno: "Penthouse", descn: "Penthouse" },
//   ]}
//   selectionLabel="descn"
//   selectionValue="recno"
//   defaultValue={wing.flatPattern}
//   returnValue={(val) => handleWingChange(i, j, "flatPattern", val?.value)}
//   customStyle={{
//     ...styles.input,
//     width: "100%",
//     backgroundColor: "#fff",
//     cursor: "pointer",
//   }}
// />


//                 <TextInput
//                   placeholder="Flat Numbers (comma separated)"
//                   value={wing.flatNumbers.join(",")}
//                   returnValue={(val) =>
//                     handleWingChange(i, j, "flatNumbers", val)
//                   }
//                   customStyle={styles.input}
//                 />
//               </div>
//             ))}
//           </div>
//         ))}

//         <button type="button" onClick={addBuilding} style={styles.addBtn}>
//           + Add Building
//         </button>

//         <button type="submit" style={styles.submitBtn} disabled={loading}>
//           {loading ? "Submitting..." : "Register Society"}
//         </button>
//       </form>
//     </div>
//   );
// }

// const styles = {
//   container: {
//     width: "99%",
//     maxWidth: 1200,
//     margin: "10px auto",
//     padding: "20px",
//     background: "#fdfdfd",
//     borderRadius: 16,
//     boxShadow: "0 12px 25px rgba(0,0,0,0.12)",
//     fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
//   },
//   title: {
//     fontSize: 25,
//     fontWeight: "700",
//     marginBottom: 10,
//     color: "#0d6efd",
//     textAlign: "center",
//   },
//   subTitle: {
//     fontSize: 22,
//     fontWeight: "600",
//     marginTop: 25,
//     marginBottom: 15,
//     color: "#333",
//   },
//   form: { display: "flex", flexDirection: "column", gap: 15 },
//   twoColumns: {
//     display: "grid",
//     gridTemplateColumns: "1fr 1fr",
//     columnGap: 20,
//     rowGap: 15,
//   },
//   input: {
//     padding: "12px",
//     border: "1px solid #ccc",
//     borderRadius: 10,
//     fontSize: 15,
//     outline: "none",
//     width: "100%",
//     boxSizing: "border-box",
//     backgroundColor: "#fafafa",
//     transition: "0.3s",
//   },
//   submitBtn: {
//     padding: 16,
//     marginTop: 20,
//     background: "#0d6efd",
//     color: "#fff",
//     border: "none",
//     borderRadius: 10,
//     fontSize: 16,
//     fontWeight: "600",
//     cursor: "pointer",
//   },
//   buildingCard: {
//     border: "1px solid #e0e0e0",
//     borderRadius: 12,
//     padding: 25,
//     marginBottom: 20,
//     background: "#fff",
//   },
//   wingContainer: {
//     marginTop: 12,
//     display: "grid",
//     gridTemplateColumns: "1fr 1fr",
//     columnGap: 20,
//     rowGap: 12,
//   },
//   addBtn: {
//     padding: "10px 16px",
//     background: "#198754",
//     color: "#fff",
//     border: "none",
//     borderRadius: 8,
//     cursor: "pointer",
//     marginTop: 10,
//     width: "fit-content",
//     fontWeight: "500",
//   },
// };

// export default RegisterSociety;
 
