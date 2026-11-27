import { Upload } from "lucide-react";
import { useI18n } from "@/providers/i18n-provider";
import { useCSVReader } from "react-papaparse";

import { Button } from "@/components/ui/button";

export type CSVResults = {
  data: string[][];
  errors: unknown[];
  meta: Record<string, unknown>;
};

type Props = {
  onUpload: (results: CSVResults) => void;
};

type RenderProps = {
  getRootProps: () => Record<string, unknown>;
};

export const UploadButton = ({ onUpload }: Props) => {
  const { CSVReader } = useCSVReader();
  const { t } = useI18n();

  return (
    <CSVReader onUploadAccepted={onUpload}>
      {({ getRootProps }: RenderProps) => (
        <Button
          type="button"
          variant="outline"
          className="h-9"
          {...getRootProps()}
        >
          <Upload />
          {t("Import CSV")}
        </Button>
      )}
    </CSVReader>
  );
};
