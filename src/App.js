
import React from "react";
import AppNavigator from "./Navigator/AppNavigator";
import { UserProvider } from "./context/UserContext.jsx"; // adjust path

const App = () => {
  return (
    <UserProvider>
      <AppNavigator />
    </UserProvider>
  );
};

export default App;
