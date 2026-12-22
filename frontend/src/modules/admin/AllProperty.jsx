import { useEffect, useState } from "react";
import { Table } from "antd";
import api, { formatPrice, getErrorMessage } from "../../api/axios";
import StatusTag from "../../components/StatusTag";
import useToast from "../common/Toast";
import { noTranslate } from "../../components/NoTranslate";

// Admin: every property listed on the platform.
const AllProperty = ({ refreshKey }) => {
  const toast = useToast();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get("/admin/properties")
      .then(({ data }) => setProperties(data.data))
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  const columns = [
    { title: "Property ID", dataIndex: "_id", render: (id) => <span className="font-mono text-xs">{id}</span> },
    {
      title: "Owner",
      dataIndex: "ownerName",
      render: (name, record) => (
        <div>
          <div>{name}</div>
          <div className="font-mono text-xs text-zinc-500">{record.ownerId}</div>
        </div>
      ),
    },
    { title: "Property Type", dataIndex: "propertyType", render: (t) => <span className="capitalize text-brand-400">{t}</span> },
    { title: "Ad Type", dataIndex: "propertyAdType", render: (t) => <span className="capitalize">{t}</span> },
    { title: "Property Address", dataIndex: "propertyAddress", width: 240, render: noTranslate },
    { title: "Owner Contact", dataIndex: "ownerContact", render: noTranslate },
    { title: "Amount", dataIndex: "propertyAmt", render: (a) => <span className="font-medium text-zinc-100" translate="no">{formatPrice(a)}</span> },
    { title: "Availability", dataIndex: "isAvailable", render: (s) => <StatusTag status={s} /> },
  ];

  return (
    <Table rowKey="_id" columns={columns} dataSource={properties} loading={loading} scroll={{ x: true }}
      pagination={{ pageSize: 8, hideOnSinglePage: true }} />
  );
};

export default AllProperty;
