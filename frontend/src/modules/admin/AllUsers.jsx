import { useCallback, useEffect, useState } from "react";
import { Table } from "antd";
import api, { getErrorMessage } from "../../api/axios";
import StatusTag from "../../components/StatusTag";
import { CheckIcon, XMarkIcon } from "@heroicons/react/20/solid";
import useToast from "../common/Toast";
import { noTranslate } from "../../components/NoTranslate";

const TYPE_COLORS = { Admin: "text-zinc-50", Owner: "text-brand-400", Renter: "text-ok" };

// Admin: every registered user. Owners can be granted (approved) or ungranted here.
const AllUsers = ({ onChanged }) => {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/users");
      setUsers(data.data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const setGrant = async (user, granted) => {
    setUpdatingId(user._id);
    try {
      const { data } = await api.patch(`/admin/users/${user._id}/grant`, { granted });
      toast.success(data.message);
      await loadUsers();
      onChanged?.();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUpdatingId(null);
    }
  };

  const columns = [
    { title: "User ID", dataIndex: "_id", render: (id) => <span className="font-mono text-xs" translate="no">{id}</span> },
    { title: "Name", dataIndex: "name", render: noTranslate },
    { title: "Email", dataIndex: "email", render: noTranslate },
    {
      title: "Type",
      dataIndex: "type",
      filters: ["Admin", "Owner", "Renter"].map((t) => ({ text: t, value: t })),
      onFilter: (value, record) => record.type === value,
      render: (t) => <span className={`font-medium ${TYPE_COLORS[t]}`}>{t}</span>,
    },
    {
      title: "Granted (Owners Only)",
      dataIndex: "granted",
      render: (g, record) => (record.type === "Owner" ? <StatusTag status={g || "ungranted"} /> : null),
    },
    { title: "Joined", dataIndex: "createdAt", render: (d) => new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => {
        if (record.type !== "Owner") return null;
        const isGranted = record.granted === "granted";
        return (
          <button
            key={isGranted ? "ungrant" : "grant"}
            disabled={updatingId === record._id}
            onClick={() => setGrant(record, isGranted ? "ungranted" : "granted")}
            className={isGranted ? "btn-danger" : "btn-ok"}
          >
            {isGranted ? <XMarkIcon className="h-4 w-4" aria-hidden="true" /> : <CheckIcon className="h-4 w-4" aria-hidden="true" />}
            <span>{isGranted ? "Ungrant" : "Grant"}</span>
          </button>
        );
      },
    },
  ];

  return (
    <Table rowKey="_id" columns={columns} dataSource={users} loading={loading} scroll={{ x: true }}
      pagination={{ pageSize: 10, hideOnSinglePage: true }} />
  );
};

export default AllUsers;
