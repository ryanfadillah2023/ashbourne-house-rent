import { useState } from "react";
import DashboardLayout from "../../../components/DashboardLayout";
import { useAuth } from "../../../context/AuthContext";
import AllProperties from "./AllProperties";
import BookingHistory from "./BookingHistory";

// Renter dashboard: browse properties and see booking history.
const RenterHome = () => {
  const { user } = useAuth();
  const [activeKey, setActiveKey] = useState("properties");
  const [refreshKey, setRefreshKey] = useState(0);

  const handleBooked = () => {
    setRefreshKey((k) => k + 1);
    setActiveKey("history");
  };

  return (
    <DashboardLayout
      greeting="Welcome,"
      name={user?.name}
      subtitle="Find a place you like and send a booking request to the owner."
      activeKey={activeKey}
      onChange={setActiveKey}
      items={[
        { key: "properties", label: "All Properties", children: <AllProperties onBooked={handleBooked} /> },
        { key: "history", label: "Booking History", children: <BookingHistory refreshKey={refreshKey} /> },
      ]}
    />
  );
};

export default RenterHome;
