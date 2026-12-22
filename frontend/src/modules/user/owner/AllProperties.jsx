import { useCallback, useEffect, useState } from "react";
import { Modal, Popconfirm, Table } from "antd";
import api, { formatPrice, getErrorMessage } from "../../../api/axios";
import StatusTag from "../../../components/StatusTag";
import { TrashIcon } from "@heroicons/react/20/solid";
import useToast from "../../common/Toast";
import PropertyForm from "./PropertyForm";
import { noTranslate } from "../../../components/NoTranslate";

// Owner: list, edit and delete the owner's own properties.
const AllProperties = ({ refreshKey }) => {
  const toast = useToast();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  const loadProperties = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/owner/properties");
      setProperties(data.data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadProperties();
  }, [loadProperties, refreshKey]);

  const handleDelete = async (id) => {
    try {
      const { data } = await api.delete(`/owner/properties/${id}`);
      toast.success(data.message);
      loadProperties();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleUpdate = async (formData) => {
    try {
      const { data } = await api.patch(`/owner/properties/${editing._id}`, formData);
      toast.success(data.message);
      setEditing(null);
      loadProperties();
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error));
      return false;
    }
  };

  const columns = [
    { title: "Property ID", dataIndex: "_id", render: (id) => <span className="font-mono text-xs">{id}</span> },
    { title: "Property Type", dataIndex: "propertyType", render: (t) => <span className="capitalize">{t}</span> },
    { title: "Ad Type", dataIndex: "propertyAdType", render: (t) => <span className="capitalize">{t}</span> },
    { title: "Address", dataIndex: "propertyAddress", width: 260, render: noTranslate },
    { title: "Owner Contact", dataIndex: "ownerContact", render: noTranslate },
    { title: "Amount", dataIndex: "propertyAmt", render: (a) => noTranslate(formatPrice(a)) },
    { title: "Availability", dataIndex: "isAvailable", render: (s) => <StatusTag status={s} /> },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <div className="flex gap-2">
          <button className="btn-outline" onClick={() => setEditing(record)}>Edit</button>
          <Popconfirm
            title="Delete this property?"
            description="Its bookings will be removed too."
            okText="Delete"
            okButtonProps={{ danger: true }}
            onConfirm={() => handleDelete(record._id)}
          >
            <button className="btn-danger">
              <TrashIcon className="h-4 w-4" aria-hidden="true" />
              <span>Delete</span>
            </button>
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <>
      <Table rowKey="_id" columns={columns} dataSource={properties} loading={loading} scroll={{ x: true }}
        pagination={{ pageSize: 8, hideOnSinglePage: true }} locale={{ emptyText: "You have not added any property yet" }} />

      <Modal open={!!editing} onCancel={() => setEditing(null)} footer={null} width={900} destroyOnHidden title="Edit Property">
        {editing && (
          <PropertyForm
            initialValues={{
              propertyType: editing.propertyType,
              propertyAdType: editing.propertyAdType,
              propertyAddress: editing.propertyAddress,
              ownerContact: editing.ownerContact,
              propertyAmt: editing.propertyAmt,
              additionalInfo: editing.additionalInfo || "",
              amenities: editing.amenities || [],
              isAvailable: editing.isAvailable,
            }}
            showAvailability
            submitLabel="Save Changes"
            onSubmit={handleUpdate}
          />
        )}
      </Modal>
    </>
  );
};

export default AllProperties;
