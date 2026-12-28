import { Platform } from "react-native";
import * as XLSX from "xlsx";
import { File, Paths } from "expo-file-system";
import * as LegacyFileSystem from "expo-file-system/legacy";

const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export async function exportReportToExcel(
  rows: (string | number)[][],
): Promise<string> {
  if (Platform.OS === "web") throw new Error("Ekspor Excel hanya tersedia di HP");

  const sheet = XLSX.utils.aoa_to_sheet(rows);
  sheet["!cols"] = [{ wch: 18 }, { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 16 }];

  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Laporan");
  const fileName = `laporan-workLog-${Date.now()}.xlsx`;

  if (Platform.OS === "android") {
    const permission =
      await LegacyFileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
    if (!permission.granted) {
      throw new Error("Penyimpanan dibatalkan");
    }

    const base64 = XLSX.write(book, { type: "base64", bookType: "xlsx" });
    const uri =
      await LegacyFileSystem.StorageAccessFramework.createFileAsync(
        permission.directoryUri,
        fileName,
        XLSX_MIME,
      );
    await LegacyFileSystem.StorageAccessFramework.writeAsStringAsync(
      uri,
      base64,
      { encoding: LegacyFileSystem.EncodingType.Base64 },
    );
    return `File berhasil disimpan sebagai ${fileName}`;
  }

  const bytes = XLSX.write(book, { type: "array", bookType: "xlsx" });
  const file = new File(Paths.document, fileName);
  file.create();
  await file.write(new Uint8Array(bytes));
  return `File berhasil disimpan ke Files sebagai ${fileName}`;
}