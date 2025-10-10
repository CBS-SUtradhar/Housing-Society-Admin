
//correct code Api Succefully
import React, { useState, useContext, useEffect } from "react";
import {
  TextField,
  MenuItem,
  Card,
  CardContent,
  Button,
} from "@mui/material";
import { useLocation } from "react-router-dom";
import axios from "axios";
import { getUserTypesApi, GetBuildingApi, GetWingApi } from "../APICall/APIService";
import { UserContext } from "../context/UserContext";

const BASEURL = "https://housingsociety.sutradhar.tech/dev/backend/api/v1/";
const GET_UNASSIGNED_PROPERTIES_URL = `${BASEURL}getunassignedproperties/`;
const CREATE_APP_KEY_URL = `${BASEURL}createappkey/`;

export default function PropertyRegister() {
  const location = useLocation();
  const societyId = location.state?.societyId;

  const { roleConfig } = useContext(UserContext);

  const [roles, setRoles] = useState([]);
  const [users, setUsers] = useState([]);
  const [buildingList, setBuildingList] = useState([]);
  const [wingList, setWingList] = useState([]);
  const [selectedBuilding, setSelectedBuilding] = useState("");
  const [selectedWing, setSelectedWing] = useState("");

  // fetch roles
  useEffect(() => {
    const fetchRoles = async () => {
      const res = await getUserTypesApi();
      if (res?.Success && Array.isArray(res.Data)) setRoles(res.Data);
      else if (Array.isArray(res)) setRoles(res);
    };
    fetchRoles();
  }, []);

  // fetch buildings
  useEffect(() => {
    if (!societyId) return;
    const fetchBuildings = async () => {
      try {
        const resp = await GetBuildingApi(societyId);
        const buildings = Array.isArray(resp) ? resp : resp?.Data || [];
        setBuildingList(
          buildings.map((b) => ({
            building_id: b.building_id,
            buildingname: b.buildingname || b.building_name,
          }))
        );
      } catch (err) {
        console.error("Error fetching buildings:", err);
      }
    };
    fetchBuildings();
  }, [societyId]);

  // fetch wings
  useEffect(() => {
    if (!selectedBuilding || !societyId) return;
    const fetchWings = async () => {
      try {
        const resp = await GetWingApi({
          building_id: selectedBuilding,
          society_id: societyId,
        });
        const wings = Array.isArray(resp) ? resp : resp?.Data || [];
        setWingList(wings);
      } catch (err) {
        console.error("Error fetching wings:", err);
      }
    };
    fetchWings();
  }, [selectedBuilding, societyId]);

  // fetch unassigned flats
  useEffect(() => {
    if (!selectedBuilding || !selectedWing || !societyId) return;

    const fetchUnassignedFlats = async () => {
      try {
        const resp = await axios.post(GET_UNASSIGNED_PROPERTIES_URL, {
          society_id: societyId,
          building_id: selectedBuilding,
          wing_id: selectedWing,
        });

        if (resp?.data?.Success && Array.isArray(resp.data.Data)) {
          const flatUsers = resp.data.Data.map((f) => ({
            property_id: f.property_id,
            flat: f.flat_number,
            fullName: "",
            contact: "",
            email: "",
            roleRecno: "",
            role: null,
          }));
          setUsers(flatUsers);
        } else {
          setUsers([]);
        }
      } catch (err) {
        console.error("Error fetching unassigned flats:", err);
      }
    };

    fetchUnassignedFlats();
  }, [selectedBuilding, selectedWing, societyId]);

  const handleChange = (index, field, value) => {
    const updatedUsers = [...users];
    if (field === "role") {
      const roleObj = roles.find((r) => r.recno === value) || null;
      updatedUsers[index].roleRecno = value;
      updatedUsers[index].role = roleObj;
    } else {
      updatedUsers[index][field] = value;
    }
    setUsers(updatedUsers);
  };

  // ✅ create app key API call + email
  const sendEmail = async (u) => {
    if (!u.fullName || !u.contact || !u.email || !u.role) {
      return alert("Fill all details before sending email");
    }

    try {
      const payload = {
        userrole_id: Number(u.roleRecno),
        descn: u.fullName,
        mobile: u.contact,
        email: u.email,
        property_id: Number(u.property_id),
        appcode: "MYAPP123",
      };

      const res = await axios.post(CREATE_APP_KEY_URL, payload);
      console.log("CreateAppKey API Response:", res.data);

      if (res.data?.success) {
        const subject = `Flat ${u.flat} Registration Details`;
        const body = `Hello ${u.fullName},

Here are your registration details:

Flat Number: ${u.flat}
Mobile Number: ${u.contact}
Role: ${u.role?.descn || ""}
Keycode: ${res.data.keycode}
Appcode: ${res.data.appcode}

Regards,
Society Admin`;

        const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
          u.email
        )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

        window.open(gmailUrl, "_blank");

        alert(`✅ ${res.Data.Message}\n\n🔑 Keycode: ${res.data.keycode}\nAppcode: ${res.data.appcode}`);
      } else {
        alert("⚠️ " + (res.Data?.Message || "CreateAppKey API failed"));
      }
    } catch (err) {
      console.error("CreateAppKey error:", err);
      alert("❌ Failed to send invitation. Check console.");
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Property Registration</h2>

      {/* 🔹 Building + Wing dropdowns */}
      <div style={{ display: "flex", gap: "20px", marginBottom: "20px" }}>
        <TextField
          select
          label="Select Building"
          value={selectedBuilding}
          onChange={(e) => {
            setSelectedBuilding(e.target.value);
            setSelectedWing("");
            setUsers([]);
          }}
          fullWidth
        >
          {buildingList.map((b) => (
            <MenuItem key={b.building_id} value={b.building_id}>
              {b.buildingname}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          label="Select Wing"
          value={selectedWing}
          onChange={(e) => setSelectedWing(e.target.value)}
          fullWidth
          disabled={!selectedBuilding}
        >
          {wingList.map((w) => (
            <MenuItem key={w.wing_id} value={w.wing_id}>
              {w.wingname || w.wing_name}
            </MenuItem>
          ))}
        </TextField>
      </div>

      {/* 🔹 User list */}
      {users.map((u, idx) => (
        <Card key={idx} sx={{ mb: 2 }}>
          <CardContent
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 2fr 2fr 2fr 2fr 1fr",
              gap: "10px",
              alignItems: "center",
            }}
          >
            <TextField label="Flat" value={u.flat} disabled fullWidth />
            <TextField
              label="Full Name"
              value={u.fullName}
              onChange={(e) => handleChange(idx, "fullName", e.target.value)}
              fullWidth
            />
            <TextField
              label="Email"
              value={u.email}
              onChange={(e) => handleChange(idx, "email", e.target.value)}
              fullWidth
            />
            <TextField
              label="Contact"
              value={u.contact}
              onChange={(e) => handleChange(idx, "contact", e.target.value)}
              fullWidth
            />
            <TextField
              select
              label="Role"
              value={u.roleRecno || ""}
              onChange={(e) => handleChange(idx, "role", e.target.value)}
              fullWidth
            >
              {roles.map((r) => (
                <MenuItem key={r.recno} value={r.recno}>
                  {r.descn}
                </MenuItem>
              ))}
            </TextField>

            {/* Send Email button */}
            <Button
              variant="contained"
              color="primary"
              onClick={() => sendEmail(u)}
            >
              Send Email
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

const styles = {
  container: {
    width: "90%",
    margin: "40px auto",
    padding: "20px",
    border: "1px solid #ddd",
    borderRadius: "10px",
    boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
    background: "#fff",
  },
  title: {
    textAlign: "center",
    marginBottom: "20px",
    fontSize: "20px",
    fontWeight: "600",
    color: "#2266e2",
  },
};

