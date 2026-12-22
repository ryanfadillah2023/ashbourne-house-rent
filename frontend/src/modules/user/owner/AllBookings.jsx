import { useCallback, useEffect, useState } from "react";
import { Table } from "antd";
import api, { getErrorMessage } from "../../../api/axios";
import StatusTag from "../../../components/StatusTag";
import { CheckIcon, ClockIcon } from "@heroicons/react/20/solid";
import useToast from "../../common/Toast";
import { noTranslate } from "../../../components/NoTranslate";

// Owner: booking requests on the owner's properties. "Mark Booked" makes the property unavailable.
const AllBookings = ({ refreshKey, onChanged }) => {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/owner/bookings");
      setBookings(data.data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings, refreshKey]);

  const changeStatus = async (booking, status) => {
    setUpdatingId(booking._id);
    try {
      const { data } = await api.patch(`/owner/bookings/${booking._id}/status`, { status });
      toast.success(data.message);
      await loadBookings();
      onChanged?.();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUpdatingId(null);
    }
  };

  const columns = [
    { title: "Booking ID", dataIndex: "_id", render: (id) => <span className="font-mono text-xs" translate="no">{id}</span> },
    {
      title: "Property",
      dataIndex: "propertyId",
      render: (p) => (p ? noTranslate(p.propertyAddress) : <span className="text-zinc-500">Property removed</span>),
    },
    { title: "Tenant Name", dataIndex: "userName", render: noTranslate },
    { title: "Tenant Phone", dataIndex: "phone", render: noTranslate },
    { title: "Requested On", dataIndex: "createdAt", render: (d) => new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) },
    { title: "Booking Status", dataIndex: "bookingStatus", render: (s) => <StatusTag status={s} /> },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) =>
        record.bookingStatus === "pending" ? (
          <button
            key="book"
            className="btn-ok"
            disabled={updatingId === record._id}
            onClick={() => changeStatus(record, "booked")}
          >
            <CheckIcon className="h-4 w-4" aria-hidden="true" />
            <span>Mark Booked</span>
          </button>
        ) : (
          <button
            key="pending"
            className="btn-warn"
            disabled={updatingId === record._id}
            onClick={() => changeStatus(record, "pending")}
          >
            <ClockIcon className="h-4 w-4" aria-hidden="true" />
            <span>Mark Pending</span>
          </button>
        ),
    },
  ];

  return (
    <Table rowKey="_id" columns={columns} dataSource={bookings} loading={loading} scroll={{ x: true }}
      pagination={{ pageSize: 8, hideOnSinglePage: true }} locale={{ emptyText: "No booking requests yet" }} />
  );
};

export default AllBookings;
