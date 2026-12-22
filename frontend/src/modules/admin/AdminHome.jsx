import { useEffect, useState } from "react";
import { BuildingOffice2Icon, CalendarDaysIcon, ClockIcon, UsersIcon } from "@heroicons/react/24/outline";
import api from "../../api/axios";
import DashboardLayout from "../../components/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import AllUsers from "./AllUsers";
import AllProperty from "./AllProperty";
import AllBookings from "./AllBookings";

const Stat = ({ icon: Icon, label, value, accent }) => (
  <div className="flex items-center gap-3 rounded-lg border border-fg/10 bg-zinc-900/60 p-4">
    <div className={`rounded-md p-2 ${accent}`}>
      <Icon className="h-5 w-5" aria-hidden="true" />
    </div>
    <div>
      <p className="text-xs text-zinc-400">{label}</p>
      <p className="text-xl font-bold text-zinc-50">{value ?? "–"}</p>
    </div>
  </div>
);

// Admin dashboard: summary numbers plus users, properties and bookings.
const AdminHome = () => {
  const { user } = useAuth();
  const [activeKey, setActiveKey] = useState("users");
  const [refreshKey, setRefreshKey] = useState(0);
  const [stats, setStats] = useState({});

  useEffect(() => {
    Promise.all([api.get("/admin/users"), api.get("/admin/properties"), api.get("/admin/bookings")])
      .then(([users, properties, bookings]) => {
        setStats({
          users: users.data.data.length,
          pendingOwners: users.data.data.filter((u) => u.type === "Owner" && u.granted !== "granted").length,
          properties: properties.data.data.length,
          bookings: bookings.data.data.length,
        });
      })
      .catch(() => setStats({}));
  }, [refreshKey]);

  return (
    <DashboardLayout
      greeting="Hi,"
      name={user?.name}
      subtitle="Approve owners and keep an eye on everything happening on Ashbourne."
      activeKey={activeKey}
      onChange={setActiveKey}
      items={[
        { key: "users", label: "All Users", children: <AllUsers onChanged={() => setRefreshKey((k) => k + 1)} /> },
        { key: "properties", label: "All Properties", children: <AllProperty refreshKey={refreshKey} /> },
        { key: "bookings", label: "All Bookings", children: <AllBookings refreshKey={refreshKey} /> },
      ]}
    >
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={UsersIcon} label="Users" value={stats.users} accent="bg-fg/5 text-zinc-300" />
        <Stat icon={ClockIcon} label="Owners awaiting approval" value={stats.pendingOwners} accent="bg-warn/10 text-warn" />
        <Stat icon={BuildingOffice2Icon} label="Properties" value={stats.properties} accent="bg-brand-500/10 text-brand-400" />
        <Stat icon={CalendarDaysIcon} label="Bookings" value={stats.bookings} accent="bg-ok/10 text-ok" />
      </div>
    </DashboardLayout>
  );
};

export default AdminHome;
