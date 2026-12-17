import fs from "node:fs";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import type { PublicCertificate } from "../shared/course.ts";
import { formatDate } from "../shared/format.ts";

const SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf";
const SERIF_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf";
const SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf";

function readable(text: string, font: PDFFont): string {
  const next = Array.from(text)
    .filter((char) => {
      try {
        font.encodeText(char);
        return true;
      } catch {
        return char === "\n" ? false : false;
      }
    })
    .join("")
    .trim();
  return next || "Student";
}

export async function renderCertificatePdf(certificate: PublicCertificate, verifyUrl: string): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const page = doc.addPage([792, 612]);
  const serif = fs.existsSync(SERIF) ? await doc.embedFont(fs.readFileSync(SERIF)) : await doc.embedFont(StandardFonts.TimesRoman);
  const serifBold = fs.existsSync(SERIF_BOLD)
    ? await doc.embedFont(fs.readFileSync(SERIF_BOLD))
    : await doc.embedFont(StandardFonts.TimesRomanBold);
  const sans = fs.existsSync(SANS) ? await doc.embedFont(fs.readFileSync(SANS)) : await doc.embedFont(StandardFonts.Helvetica);

  const cream = rgb(0.973, 0.945, 0.91);
  const ink = rgb(0.11, 0.098, 0.082);
  const green = rgb(0.055, 0.42, 0.322);
  const muted = rgb(0.42, 0.38, 0.33);

  page.drawRectangle({ x: 0, y: 0, width: 792, height: 612, color: cream });
  page.drawRectangle({ x: 28, y: 28, width: 736, height: 556, borderColor: green, borderWidth: 1.4 });
  page.drawRectangle({ x: 38, y: 38, width: 716, height: 536, borderColor: green, borderWidth: 0.6 });

  const center = (text: string, y: number, font: PDFFont, size: number, color = ink) => {
    const safe = readable(text, font);
    const width = font.widthOfTextAtSize(safe, size);
    page.drawText(safe, { x: (792 - width) / 2, y, size, font, color });
  };

  center("HARBORLINE", 470, sans, 12, green);
  center("Certificate of Completion", 424, serif, 32);
  center("This certifies that", 378, sans, 12, muted);

  let nameSize = 36;
  const name = readable(certificate.fullName, serifBold);
  while (nameSize > 20 && serifBold.widthOfTextAtSize(name, nameSize) > 620) nameSize -= 2;
  center(name, 322, serifBold, nameSize);

  const line = `has completed the ${certificate.courseTitle}`;
  center(line, 276, sans, 13);
  center("including six practical modules, the hands-on workshops,", 254, sans, 12, muted);
  center("and the final implementation playbook.", 236, sans, 12, muted);

  center(formatDate(certificate.issuedAt), 176, serif, 14);
  center("Date of completion", 156, sans, 9, muted);
  center(certificate.id, 112, serif, 14, green);
  center("Certificate ID", 94, sans, 9, muted);
  center(`Verify at ${verifyUrl}`, 58, sans, 9, muted);

  doc.setTitle(`${certificate.courseTitle} — ${certificate.fullName}`);
  doc.setAuthor("Harborline");
  return doc.save();
}
