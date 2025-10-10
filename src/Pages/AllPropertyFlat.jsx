
import React, { useEffect, useState, useContext } from "react";
import {
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Paper,
  Typography,
  CircularProgress,
  Alert,
} from "@mui/material";
import axios from "axios";
import { UserContext } from "../context/UserContext";

const BASEURL = "https://housingsociety.sutradhar.tech/dev/backend/api/v1/";
const GET_ASSIGNED_PROPERTIES_URL = `${BASEURL}getassignedproperties/`;
const GET_BUILDINGS_URL = `${BASEURL}getbuildings/`;
const GET_WINGS_URL = `${BASEURL}getwings/`;
const GET_ENTITY_LIST_URL = `${BASEURL}getentitylist/`;

export default function AllPropertyFlat() {
  const { user, roles } = useContext(UserContext);
  const societyId = user?.societyId || user?.society_id;

  const [properties, setProperties] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [wings, setWings] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch assigned properties
  useEffect(() => {
    if (!societyId) return;

    const fetchAssignedProperties = async () => {
      try {
        setLoading(true);
        const resp = await axios.post(GET_ASSIGNED_PROPERTIES_URL, {
          society_id: societyId,
        });

        if (resp.data?.Success && Array.isArray(resp.data.Data)) {
          setProperties(resp.data.Data);
          setError("");

          // Fetch member info
          const entityIds = resp.data.Data.map((p) => p.entity_id);
          const membersResp = await axios.post(GET_ENTITY_LIST_URL, {
            entity_ids: entityIds,
          });

          if (membersResp.data?.Success && Array.isArray(membersResp.data.Data)) {
            setMembers(membersResp.data.Data);
          }
        } else {
          setProperties([]);
          setError("No properties found for this society.");
        }
      } catch (err) {
        console.error("Error fetching assigned properties:", err);
        setError("Failed to fetch assigned properties.");
      } finally {
        setLoading(false);
      }
    };

    fetchAssignedProperties();
  }, [societyId]);

  // Fetch buildings and wings
  useEffect(() => {
    if (!societyId) return;

    const fetchBuildingsAndWings = async () => {
      try {
        const resp = await axios.post(GET_BUILDINGS_URL, {
          society_id: societyId,
        });

        if (resp.data?.Success && Array.isArray(resp.data.Data)) {
          setBuildings(resp.data.Data);

          // Fetch wings for each building
          resp.data.Data.forEach(async (building) => {
            try {
              const wingsResp = await axios.post(GET_WINGS_URL, {
                society_id: societyId,
                building_id: building.building_id,
              });

              if (wingsResp.data?.Success && Array.isArray(wingsResp.data.Data)) {
                setWings((prev) => [...prev, ...wingsResp.data.Data]);
              }
            } catch (err) {
              console.error("Error fetching wings:", err);
            }
          });
        }
      } catch (err) {
        console.error("Error fetching buildings:", err);
      }
    };

    fetchBuildingsAndWings();
  }, [societyId]);

  // Helpers
  const getBuildingName = (id) => {
    const building = buildings.find((b) => b.building_id === id);
    return building ? building.building_name : `ID: ${id}`;
  };

  const getWingName = (id) => {
    const wing = wings.find((w) => w.wing_id === id);
    return wing ? wing.wingname : `ID: ${id}`;
  };

  const getRoleName = (roleId) => {
    const role = roles.find((r) => r.recno === roleId);
    return role ? role.descn : `ID: ${roleId}`;
  };

  const getMemberInfo = (entityId) => {
    const member = members.find((m) => m.entity_id === entityId);
    return member
      ? {
          name: member.descn || "-",
          email: member.email || "-",
          role: getRoleName(member.userrole_id),
          mobile: member.mobile || "-",
        }
      : { name: "-", email: "-", role: "-", mobile: "-" };
  };

  return (
    <Paper style={styles.container}>
      <Typography variant="h6" style={styles.title}>
        Assigned Properties (Society ID: {societyId || "N/A"})
      </Typography>

      {loading ? (
        <div style={styles.loader}>
          <CircularProgress />
          <Typography style={{ marginLeft: "10px" }}>Loading...</Typography>
        </div>
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : (
        <div style={styles.tableWrapper}>
          <Table style={styles.table}>
            <TableHead style={styles.header}>
              <TableRow>
                <TableCell><b>Property ID</b></TableCell>
                <TableCell><b>Building</b></TableCell>
                <TableCell><b>Wing</b></TableCell>
                <TableCell><b>Flat No</b></TableCell>
                <TableCell><b>Floor No</b></TableCell>
                <TableCell><b>Member Name</b></TableCell>
                <TableCell><b>Email</b></TableCell>
                <TableCell><b>Mobile</b></TableCell>
                <TableCell><b>Role</b></TableCell>
                <TableCell><b>Status</b></TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {properties.map((p, idx) => {
                const memberInfo = getMemberInfo(p.entity_id);
                return (
                  <TableRow key={idx} hover>
                    <TableCell>{p.property_id}</TableCell>
                    <TableCell>{getBuildingName(p.building_id)}</TableCell>
                    <TableCell>{getWingName(p.wing_id)}</TableCell>
                    <TableCell>{p.flat_number}</TableCell>
                    <TableCell>{p.floor_number}</TableCell>
                    <TableCell>{memberInfo.name}</TableCell>
                    <TableCell>{memberInfo.email}</TableCell>
                    <TableCell>{memberInfo.mobile}</TableCell>
                    <TableCell>{memberInfo.role}</TableCell>
                    <TableCell>
                      {p.active === "1" ? (
                        <span style={styles.active}>Active</span>
                      ) : (
                        <span style={styles.inactive}>Inactive</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </Paper>
  );
}

// ✅ Scrollable + Sticky header styles
const styles = {
  container: {
    width: "95%",
    margin: "10px auto",
    padding: "20px",
  },
  title: {
    marginBottom: "20px",
    fontWeight: "600",
    color: "#2266e2",
  },
  tableWrapper: {
    maxHeight: "520px", // vertical scroll height
    overflowY: "auto",
    overflowX: "auto",
    border: "1px solid #ddd",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  header: {
    position: "sticky",
    top: 0,
    background: "#f5f5f5",
    zIndex: 2,
  },
  loader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
  },
  active: {
    color: "green",
    fontWeight: "bold",
  },
  inactive: {
    color: "red",
    fontWeight: "bold",
  },
};
