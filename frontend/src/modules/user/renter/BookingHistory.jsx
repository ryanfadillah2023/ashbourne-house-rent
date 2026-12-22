import { useEffect, useState } from "react";
import { Table } from "antd";
import api, { formatPrice, getErrorMessage } from "../../../api/axios";
import StatusTag from "../../../components/StatusTag";
import useToast from "../../common/Toast";
import { noTranslate } from "../../../components/NoTranslate";

// Renter: all bookings this renter has made and their status.
const BookingHistory = ({ refreshKey }) => {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get("/user/bookings")
      .then(({ data }) => setBookings(data.data))
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  const columns = [
    { title: "Booking ID", dataIndex: "_id", render: (id) => <span className="font-mono text-xs">{id}</span> },
    {
      title: "Property",
      dataIndex: "propertyId",
      render: (p) => (p ? noTranslate(p.propertyAddress) : <span className="text-zinc-500">Property removed</span>),
    },
    {
      title: "Price",
      dataIndex: "propertyId",
      key: "price",
      render: (p) => (p ? noTranslate(formatPrice(p.propertyAmt)) : "-"),
    },
    { title: "Tenant Name", dataIndex: "userName" },
    { title: "Phone", dataIndex: "phone", render: noTranslate },
    { title: "Requested On", dataIndex: "createdAt", render: (d) => new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) },
    { title: "Booking Status", dataIndex: "bookingStatus", render: (s) => <StatusTag status={s} /> },
  ];

  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold text-brand-400">All My Bookings</h2>
      <Table rowKey="_id" columns={columns} dataSource={bookings} loading={loading} scroll={{ x: true }}
        pagination={{ pageSize: 8, hideOnSinglePage: true }} locale={{ emptyText: "You have not booked any property yet" }} />
    </div>
  );
};

export default BookingHistory;
