import { useEffect, useState } from "react";
import { Table } from "antd";
import api, { getErrorMessage } from "../../api/axios";
import StatusTag from "../../components/StatusTag";
import useToast from "../common/Toast";
import { noTranslate } from "../../components/NoTranslate";

// Admin: every booking on the platform.
const AllBookings = ({ refreshKey }) => {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get("/admin/bookings")
      .then(({ data }) => setBookings(data.data))
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  const mono = (id) => <span className="font-mono text-xs" translate="no">{id}</span>;

  const columns = [
    { title: "Booking ID", dataIndex: "_id", render: mono },
    { title: "Owner ID", dataIndex: "ownerId", render: mono },
    {
      title: "Property",
      dataIndex: "propertyId",
      render: (p) => (p ? noTranslate(p.propertyAddress) : <span className="text-zinc-500">Property removed</span>),
    },
    { title: "Tenant ID", dataIndex: "userId", render: mono },
    { title: "Tenant Name", dataIndex: "userName", render: noTranslate },
    { title: "Tenant Phone", dataIndex: "phone", render: noTranslate },
    { title: "Booking Status", dataIndex: "bookingStatus", render: (s) => <StatusTag status={s} /> },
  ];

  return (
    <Table rowKey="_id" columns={columns} dataSource={bookings} loading={loading} scroll={{ x: true }}
      pagination={{ pageSize: 8, hideOnSinglePage: true }} locale={{ emptyText: "No bookings yet" }} />
  );
};

export default AllBookings;
