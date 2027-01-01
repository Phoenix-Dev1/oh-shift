"use client";

import { Toaster } from "sonner";
import { useTheme } from "./ThemeContext";

const ToastProvider = () => {
  const { theme } = useTheme();

  return (
    <Toaster 
      position="bottom-right"
      mobileOffset={{ bottom: 80 }}
      richColors 
      expand={false}
      theme={theme || "light"}
      toastOptions={{
        className: "font-sans !rounded-xl",
      }}
    />
  );
};

export default ToastProvider;
