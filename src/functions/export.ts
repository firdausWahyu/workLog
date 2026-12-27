import { Platform } from "react-native";
import * as XLSX from "xlsx";
import * as Sharing from "expo-sharing";
import { File, Paths } from "expo-file-system";

const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export async function exportReportToExcel(rows: (string | number)[][]) {
  if (Platform.OS === "web") throw new Error("Ekspor Excel hanya tersedia di HP");

  const sheet = XLSX.utils.aoa_to_sheet(rows);
  sheet["!cols"] = [{ wch: 18 }, { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 16 }];

  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Laporan");
  const bytes = XLSX.write(book, { type: "array", bookType: "xlsx" });

  const file = new File(Paths.cache, `laporan-workLog-${Date.now()}.xlsx`);
  file.create();
  await file.write(new Uint8Array(bytes));

  if (!(await Sharing.isAvailableAsync())) {
    throw new Error("Berbagi file tidak tersedia di perangkat ini");
  }
  await Sharing.shareAsync(file.uri, {
    mimeType: XLSX_MIME,
    dialogTitle: "Bagikan laporan workLog",
    UTI: "org.openxmlformats.spreadsheetml.sheet",
  });
}