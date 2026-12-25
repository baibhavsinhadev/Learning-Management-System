import { useEffect, useState } from "react";

interface ObjectUrlState {
  file: File;
  url: string;
}

export default function useObjectUrl(file: File | null): string | undefined {
  const [preview, setPreview] = useState<ObjectUrlState | null>(null);

  useEffect(() => {
    if (!file) return;

    const url = URL.createObjectURL(file);

    setPreview({
      file,
      url,
    });

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  return file && preview?.file === file ? preview.url : undefined;
}
