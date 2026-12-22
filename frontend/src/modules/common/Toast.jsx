import { App } from "antd";

// Small wrapper around Ant Design's message API so every page shows notifications the same way.
// Usage: const toast = useToast(); toast.success("Saved");
const useToast = () => {
  const { message } = App.useApp();
  return {
    success: (text) => message.success(text),
    error: (text) => message.error(text),
    info: (text) => message.info(text),
  };
};

export default useToast;
