import { useState } from "react";
import { ClockIcon } from "@heroicons/react/24/outline";
import DashboardLayout from "../../../components/DashboardLayout";
import { useAuth } from "../../../context/AuthContext";
import useToast from "../../common/Toast";
import AddProperty from "./AddProperty";
import AllProperties from "./AllProperties";
import AllBookings from "./AllBookings";

// Owner dashboard. Owners can only manage properties after an admin has approved them.
const OwnerHome = () => {
  const { user, refresh } = useAuth();
  const toast = useToast();
  const [activeKey, setActiveKey] = useState("add");
  const [refreshKey, setRefreshKey] = useState(0);
  const [checking, setChecking] = useState(false);

  const bump = () => setRefreshKey((k) => k + 1);

  const checkApproval = async () => {
    setChecking(true);
    const latest = await refresh();
    setChecking(false);
    if (latest?.granted !== "granted") toast.info("Your account has not been approved yet");
  };

  if (user?.granted !== "granted") {
    return (
      <DashboardLayout greeting="Hi," name={user?.name}>
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <ClockIcon className="h-12 w-12 text-warn" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-zinc-50">Waiting for admin approval</h2>
          <p className="max-w-md text-sm text-zinc-400">
            To keep listings trustworthy, an admin checks every new owner account. You can add properties as soon as
            your account is approved.
          </p>
          <button className="btn-primary mt-2" onClick={checkApproval} disabled={checking}>
            {checking ? "Checking..." : "Check again"}
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      greeting="Hi,"
      name={user.name}
      subtitle="Add your properties and respond to booking requests."
      activeKey={activeKey}
      onChange={setActiveKey}
      items={[
        {
          key: "add",
          label: "Add Property",
          children: (
            <AddProperty
              onAdded={() => {
                bump();
                setActiveKey("properties");
              }}
            />
          ),
        },
        { key: "properties", label: "All Properties", children: <AllProperties refreshKey={refreshKey} /> },
        { key: "bookings", label: "All Bookings", children: <AllBookings refreshKey={refreshKey} onChanged={bump} /> },
      ]}
    />
  );
};

export default OwnerHome;
