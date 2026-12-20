import { Toaster as Sonner } from "sonner";

import {
  CheckCircle2Icon,
  XCircleIcon,
  AlertTriangleIcon,
  InfoIcon,
  LoaderCircleIcon,
  XIcon,
} from "lucide-react";

export default function Toaster() {
  return (
    <Sonner
      theme="light"
      position="bottom-right"
      duration={4000}
      visibleToasts={3}
      gap={10}
      offset={24}
      mobileOffset={16}
      closeButton
      icons={{
        success: <CheckCircle2Icon size={18} />,
        error: <XIcon size={18} />,
        warning: <AlertTriangleIcon size={18} />,
        info: <InfoIcon size={18} />,
        loading: <LoaderCircleIcon size={18} className="animate-spin" />,
      }}
      toastOptions={{
        classNames: {
          toast: "lms-toast",
          title: "lms-toast-title",
          description: "lms-toast-description",
          icon: "lms-toast-icon",
          closeButton: "lms-toast-close",
          actionButton: "lms-toast-action",
          cancelButton: "lms-toast-cancel",
        },
      }}
    />
  );
}
