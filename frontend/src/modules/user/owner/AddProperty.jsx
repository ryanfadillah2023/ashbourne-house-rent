import api, { getErrorMessage } from "../../../api/axios";
import useToast from "../../common/Toast";
import PropertyForm from "./PropertyForm";

// Owner: add a new property listing.
const AddProperty = ({ onAdded }) => {
  const toast = useToast();

  const handleSubmit = async (formData) => {
    try {
      const { data } = await api.post("/owner/properties", formData);
      toast.success(data.message);
      onAdded?.();
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error));
      return false;
    }
  };

  return (
    <div className="mx-auto max-w-4xl rounded-2xl border border-fg/10 bg-zinc-900/50 p-5 sm:p-7">
      <h2 className="mb-6 text-center text-2xl font-bold text-brand-400">Add New Property</h2>
      <PropertyForm submitLabel="Submit Form" onSubmit={handleSubmit} resetOnSuccess />
    </div>
  );
};

export default AddProperty;
