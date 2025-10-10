
import React, { useContext } from "react";
import { Box, InputBase, IconButton, Badge, Avatar, Typography } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import NotificationsIcon from "@mui/icons-material/Notifications";
import { FaBars } from "react-icons/fa";
import { UserContext } from "../context/UserContext";

const Topbar = ({ toggleSidebar, isMobile }) => {
  const { user } = useContext(UserContext);

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        p: 1,
        borderBottom: "1px solid #ddd",
        backgroundColor: "#fff",
        flexWrap: "wrap",
        gap: 1,
      }}
    >
      {/* Mobile Hamburger */}
      {isMobile && (
        <IconButton onClick={toggleSidebar}>
          <FaBars />
        </IconButton>
      )}

      {/* Search Box */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          backgroundColor: "#f3f0f8",
          px: 2,
          py: 0.5,
          borderRadius: "9999px",
          flex: 1,
          minWidth: "150px",
          maxWidth: "600px",
        }}
      >
        <SearchIcon sx={{ color: "#666", mr: 1 }} />
        <InputBase placeholder="Search Society" sx={{ flex: 1, fontSize: "14px" }} />
      </Box>

      {/* Actions + User Info */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexShrink: 0 }}>
        <IconButton>
          <Badge badgeContent={3} color="error">
            <NotificationsIcon />
          </Badge>
        </IconButton>

        {/* User Info */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Avatar
            src={user?.avatar || "https://i.pravatar.cc/30"}
            sx={{ width: 32, height: 32 }}
          />
          {!isMobile && (
            <Box sx={{ display: "flex", flexDirection: "column", minWidth: 120 }}>
              <Typography variant="body2" fontWeight={600}>
              {user?.descn ?? "User"}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {user?.email || "no-email@example.com"}
              </Typography>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default Topbar;
