import { API_ENDPOINTS } from "@/config/api";

export type SpreadsheetCell = string | number | boolean | null;

export interface StyledSpreadsheet {
  filename: string;
  worksheetName: string;
  columns: string[];
  rows: SpreadsheetCell[][];
}

export async function downloadStyledSpreadsheet(
  token: string,
  spreadsheet: StyledSpreadsheet
) {
  const response = await fetch(API_ENDPOINTS.DOWNLOAD_SPREADSHEET, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(spreadsheet),
  });

  if (!response.ok) {
    const errorMessage = await response.text();
    throw new Error(errorMessage || "Unable to generate Excel file");
  }

  const objectUrl = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = `${spreadsheet.filename.replace(/\.xlsx$/i, "")}.xlsx`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}
