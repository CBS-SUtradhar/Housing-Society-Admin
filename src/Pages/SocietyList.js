


import React, { useState, useEffect, useContext } from "react";
import {
  Box, TextField, MenuItem, Card, CardContent, Typography,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, IconButton, Pagination, InputAdornment, useMediaQuery,
} from "@mui/material";
import { Link } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";
import EditIcon from "@mui/icons-material/Edit";
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import HomeWorkIcon from '@mui/icons-material/HomeWork';
import { GetSocietiesApi } from "../APICall/APIService";
import { UserContext } from "../context/UserContext";


// const styles = {
//   container: { padding: 15, width: "100%",},
//   searchContainer: {
//     display: "flex",
//     flexWrap: "wrap",
//     gap: 10,
//     marginBottom: 20,
//     alignItems: "center",
//     justifyContent: "space-between",
//     position: "sticky",
//     top: 0,
//     zIndex: 10,
//     backgroundColor: "#fff",
//     borderBottom: "1px solid #ddd",
//     padding: "8px 12px",
//     borderRadius: 8,
//     boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
//   },
//   searchInput: { flex: 1, minWidth: 200 },
//   chipRegNo: { backgroundColor: "#f3f0f8", fontWeight: "bold", maxWidth: "100%" },
//   tableHeader: { fontWeight: "bold", position: "sticky", top: 0, backgroundColor: "#f9f9f9", zIndex: 2 },
//   paginationContainer: { display: "flex", justifyContent: "flex-end", marginTop: 10 },
// };

// const styles = {
// container: {
// padding: 15,
// width: "100%",
// height: "80vh",            // ya value tu change keli tari layout adapt hoil
// display: "flex",
// flexDirection: "column",
// },
// searchContainer: {
// display: "flex",
// flexWrap: "wrap",
// gap: 10,
// marginBottom: 10,
// alignItems: "center",
// justifyContent: "space-between",
// backgroundColor: "#fff",
// borderBottom: "1px solid #ddd",
// padding: "8px ",
// borderRadius: 8,
// boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
// },
// searchInput: { flex: 1, minWidth: 200 },
// chipRegNo: {
// backgroundColor: "#f3f0f8",
// fontWeight: "bold",
// maxWidth: "100%",
// },
// tableWrapper: {
// flex: 1,                // remaining height gheil
// overflowY: "auto",      // scroll only table area
// marginTop: 10,
// },
// tableHeader: {
// fontWeight: "bold",
// position: "sticky",
// top: 0,
// backgroundColor: "#f9f9f9",
// zIndex: 2,
// },
// paginationContainer: {
// display: "flex",
// justifyContent: "flex-end",
// padding: "10px 10px",
// borderTop: "1px solid #eee",
// },
// };

const styles = {
  container: {
    padding: "15px",
    width: "97%",
    height: "82vh", // layout automatically adapt
    display: "flex",
    flexDirection: "column",
  },
  searchContainer: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 10,
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    borderBottom: "1px solid #ddd",
    padding: "8px 15px", // left-right same padding
    borderRadius: 8,
    boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
    position: "sticky",
    top: 0,
    zIndex: 10,
  },
  searchInput: {
    flex: 1,
    minWidth: 200,
  },
  chipRegNo: {
    backgroundColor: "#f3f0f8",
    fontWeight: "bold",
    maxWidth: "100%",
  },
  tableWrapper: {
    flex: 1, // remaining height
    overflowY: "auto", // scroll only table area
    marginTop: 10,
  },
  tableHeader: {
    fontWeight: "bold",
    position: "sticky",
    top: 0,
    backgroundColor: "#f9f9f9",
    zIndex: 2,
  },
  paginationContainer: {
    display: "flex",
    justifyContent: "flex-end",
    padding: "10px 15px", // left-right same padding
    borderTop: "1px solid #eee",
  },
};

const SocietyList = () => {
  const { user } = useContext(UserContext);
  const [societies, setSocieties] = useState([]);
  const [filteredSocieties, setFilteredSocieties] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [loading, setLoading] = useState(false);

  const isMobile = useMediaQuery("(max-width:600px)");

  useEffect(() => {
    const fetchSocieties = async () => {
      try {
        const res = await GetSocietiesApi({});
        if (res?.Success && res.Data) {
          let societyData = res.Data;
          if (user && user.roleId !== 161) {
            societyData = societyData.filter(s => s.society_id === user.societyId);
          }
          //console log
            console.log("Society IDs:", societyData.map(s => s.society_id));
          setSocieties(societyData);
          setFilteredSocieties(societyData);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchSocieties();
  }, [user]);

  useEffect(() => {
    let filtered = [...societies];
    if (searchText.trim()) {
      const text = searchText.toLowerCase();
      filtered = filtered.filter(s =>
        s.descn.toLowerCase().includes(text) ||
        s.registration_number.toLowerCase().includes(text)
      );
    }
    if (statusFilter) filtered = filtered.filter(s => (s.active ? "Active" : "Inactive") === statusFilter);
    if (typeFilter) filtered = filtered.filter(s => s.typeofsociety === typeFilter);
    setFilteredSocieties(filtered);
  }, [searchText, statusFilter, typeFilter, societies]);

  if (loading) return <Box style={styles.container}><Typography>Loading societies...</Typography></Box>;

  return (
    <Box style={styles.container}>
      {/* Search & Filters */}
      <Box style={{ ...styles.searchContainer, flexDirection: isMobile ? "column" : "row" }}>
        <TextField
          variant="outlined"
          placeholder="Search by Name or Reg No"
          value={searchText}
          onChange={e => setSearchText(e.target.value)}
          style={styles.searchInput}
          size="small"
          InputProps={{
            startAdornment: (<InputAdornment position="start"><SearchIcon /></InputAdornment>),
            style: { height: 36, padding: "0 8px" }
          }}
        />
        <TextField
          select
          size="small"
          label="Status"
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          style={{ width: isMobile ? "100%" : 200 }}
        >
          <MenuItem value="">All</MenuItem>
          <MenuItem value="Active">Active</MenuItem>
          <MenuItem value="Inactive">Inactive</MenuItem>
        </TextField>
        <TextField
          select
          size="small"
          label="Type"
          value={typeFilter}
          onChange={e => setTypeFilter(e.target.value)}
          style={{ width: isMobile ? "100%" : 200 }}
        >
          <MenuItem value="">All</MenuItem>
          <MenuItem value="Residential">Residential</MenuItem>
          <MenuItem value="Commercial">Commercial</MenuItem>
        </TextField>
      </Box>

      <Typography variant="h6" style={{ marginBottom: 10 }}>
        Registered Societies ({filteredSocieties.length})
      </Typography>

      <Card>
        <CardContent>
          <TableContainer style={{ maxHeight: "65vh" }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell style={styles.tableHeader}>Society Name</TableCell>
                  <TableCell style={styles.tableHeader}>Registration Number</TableCell>
                  <TableCell style={styles.tableHeader}>Address</TableCell>
                  <TableCell style={styles.tableHeader}>City</TableCell>
                  <TableCell style={styles.tableHeader}>State</TableCell>
                  <TableCell style={styles.tableHeader}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredSocieties.map(s => (
                  console.log("Row Society ID:", s.society_id),
                  <TableRow key={s.society_id} hover>
                    <TableCell>{s.descn}</TableCell>
                    <TableCell><Chip label={s.registration_number} style={styles.chipRegNo} /></TableCell>
                    <TableCell>{s.address}</TableCell>
                    <TableCell>{s.city}</TableCell>
                    <TableCell>{s.state}</TableCell>
                    <TableCell>

                      <Link to="/PropertyRegister" state={{ societyId: s.society_id }}>
                        <IconButton size="small" color="secondary"><HomeWorkIcon /></IconButton>
                      </Link>
                      <IconButton size="small" color="secondary"><EditIcon /></IconButton>
                      <Link to="/SocietyAdminInvitation" state={{ prefill: s }}>
                        <IconButton size="small" color="secondary"><MailOutlineIcon /></IconButton>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Box style={styles.paginationContainer}>
            <Pagination count={1} page={1} color="primary" />
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default SocietyList;



