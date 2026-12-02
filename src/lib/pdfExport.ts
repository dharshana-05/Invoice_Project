import { jsPDF } from "jspdf";
import { Invoice } from "@/types/invoice";
import { calculateInvoiceTotals, calculateLineAmount, formatCurrency } from "./calculations";

const COLORS = {
  navy: [8, 35, 79] as const,
  blue: [11, 63, 125] as const,
  accent: [57, 130, 196] as const,
  text: [68, 68, 68] as const,
  muted: [108, 116, 124] as const,
  border: [190, 196, 203] as const,
  pale: [247, 249, 251] as const,
  white: [255, 255, 255] as const,
};

const PAGE_WIDTH = 210;
const LEFT = 14;
const RIGHT = 196;
const CONTENT_BOTTOM = 240;
const COLUMN = {
  description: 18,
  descriptionEnd: 102,
  quantity: 112,
  quantityEnd: 122,
  price: 155,
  priceEnd: 159,
  total: 192,
};

function setTextColor(doc: jsPDF, color: readonly number[]) {
  doc.setTextColor(color[0], color[1], color[2]);
}

function setFillColor(doc: jsPDF, color: readonly number[]) {
  doc.setFillColor(color[0], color[1], color[2]);
}

function setDrawColor(doc: jsPDF, color: readonly number[]) {
  doc.setDrawColor(color[0], color[1], color[2]);
}

function pdfCurrency(amount: number): string {
  return formatCurrency(amount).replace(/^₹\s?/, "INR ");
}

function drawGradientHeader(doc: jsPDF, invoiceNumber: string) {
  const steps = 60;
  for (let index = 0; index < steps; index += 1) {
    const progress = index / (steps - 1);
    const from = progress < 0.55 ? COLORS.navy : COLORS.blue;
    const to = progress < 0.55 ? COLORS.blue : COLORS.accent;
    const localProgress = progress < 0.55 ? progress / 0.55 : (progress - 0.55) / 0.45;
    const color = from.map((channel, i) =>
      Math.round(channel + (to[i] - channel) * localProgress)
    );
    setFillColor(doc, color);
    doc.rect((PAGE_WIDTH * index) / steps, 0, PAGE_WIDTH / steps + 0.15, 50, "F");
  }

  setTextColor(doc, COLORS.white);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(25);
  doc.text("INVOICE", LEFT, 20);
  doc.setFontSize(11);
  doc.text(`NO: ${invoiceNumber}`, RIGHT, 20, { align: "right" });

  const drawWave = (base: number, color: readonly number[]) => {
    const wavePoints: Array<[number, number]> = [];
    for (let index = 0; index <= 40; index += 1) {
      const progress = index / 40;
      const x = PAGE_WIDTH * progress;
      const y = base + 8 * progress + 3 * Math.sin(progress * Math.PI * 2);
      wavePoints.push([x, y]);
    }
    wavePoints.push([PAGE_WIDTH, 50], [0, 50]);
    const waveLines = wavePoints.slice(1).map((point, index) => [
      point[0] - wavePoints[index][0],
      point[1] - wavePoints[index][1],
    ]);
    setFillColor(doc, color);
    doc.lines(waveLines, wavePoints[0][0], wavePoints[0][1], [1, 1], "F", true);
  };
  drawWave(31, COLORS.accent);
  drawWave(35, COLORS.white);
}

function drawTableHeader(doc: jsPDF, y: number): number {
  setFillColor(doc, COLORS.blue);
  doc.rect(LEFT, y, RIGHT - LEFT, 10, "F");
  setDrawColor(doc, COLORS.border);
  doc.setLineWidth(0.25);
  [COLUMN.descriptionEnd, COLUMN.quantityEnd, COLUMN.priceEnd].forEach((x) => {
    doc.line(x, y, x, y + 10);
  });
  setTextColor(doc, COLORS.white);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text("Description", COLUMN.description, y + 6.5);
  doc.text("Qty", COLUMN.quantity, y + 6.5, { align: "center" });
  doc.text("Unit Price", COLUMN.price, y + 6.5, { align: "right" });
  doc.text("Total", COLUMN.total, y + 6.5, { align: "right" });
  doc.setFont("helvetica", "normal");
  return y + 10;
}

function startContinuationPage(doc: jsPDF, invoiceNumber: string, withTable: boolean) {
  doc.addPage();
  drawGradientHeader(doc, invoiceNumber);
  return withTable ? drawTableHeader(doc, 56) : 63;
}

function drawAddressColumn(
  doc: jsPDF,
  title: string,
  values: Array<{ value?: string; bold?: boolean }>,
  x: number,
  y: number,
  width: number
): number {
  setTextColor(doc, COLORS.text);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(title, x, y);
  let currentY = y + 7;

  values.forEach(({ value, bold }) => {
    if (!value?.trim()) return;
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(bold ? 10 : 9);
    setTextColor(doc, bold ? COLORS.text : COLORS.muted);
    const lines = doc.splitTextToSize(value.trim(), width);
    doc.text(lines, x, currentY);
    currentY += lines.length * 4.5;
  });
  return currentY;
}

function drawBillingDetails(doc: jsPDF, invoice: Invoice): number {
  const leftEnd = drawAddressColumn(
    doc,
    "Bill To",
    [
      { value: invoice.clientName, bold: true },
      { value: invoice.clientPhone },
      { value: invoice.clientEmail },
      { value: invoice.clientAddress },
    ],
    LEFT,
    62,
    82
  );
  const businessDetails = [
    { value: invoice.businessName, bold: true },
    { value: invoice.businessPhone },
    { value: invoice.businessEmail },
    { value: invoice.businessAddress },
  ];
  const hasBusinessDetails = businessDetails.some(({ value }) => Boolean(value?.trim()));
  const rightEnd = hasBusinessDetails
    ? drawAddressColumn(doc, "From", businessDetails, 112, 62, 82)
    : 62;
  let y = Math.max(leftEnd, rightEnd) + 4;

  setDrawColor(doc, COLORS.border);
  doc.setLineWidth(0.3);
  doc.line(LEFT, y, RIGHT, y);
  y += 7;
  setTextColor(doc, COLORS.text);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("Invoice date:", LEFT, y);
  doc.text("Due date:", 108, y);
  doc.setFont("helvetica", "normal");
  setTextColor(doc, COLORS.muted);
  doc.text(invoice.issueDate, 38, y);
  doc.text(invoice.dueDate, 131, y);
  return y + 8;
}

function drawItemRow(
  doc: jsPDF,
  y: number,
  height: number,
  descriptionLines: string[],
  item: Invoice["items"][number],
  firstChunk: boolean,
  shade: boolean
) {
  if (shade) {
    setFillColor(doc, COLORS.pale);
    doc.rect(LEFT, y, RIGHT - LEFT, height, "F");
  }

  setDrawColor(doc, COLORS.border);
  doc.setLineWidth(0.25);
  doc.rect(LEFT, y, RIGHT - LEFT, height, "S");
  [COLUMN.descriptionEnd, COLUMN.quantityEnd, COLUMN.priceEnd].forEach((x) => {
    doc.line(x, y, x, y + height);
  });

  setTextColor(doc, COLORS.text);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(descriptionLines, COLUMN.description, y + 6);
  if (firstChunk) {
    doc.text(String(item.quantity), COLUMN.quantity, y + 6, { align: "center" });
    doc.text(pdfCurrency(item.unitPrice), COLUMN.price, y + 6, { align: "right" });
    doc.text(
      pdfCurrency(calculateLineAmount(item.quantity, item.unitPrice)),
      COLUMN.total,
      y + 6,
      { align: "right" }
    );
  }
}

function drawSummary(
  doc: jsPDF,
  invoice: Invoice,
  y: number
): number {
  const totals = calculateInvoiceTotals(
    invoice.items,
    invoice.taxRate,
    invoice.discountAmount
  );
  const rows = [
    { label: "Subtotal", value: pdfCurrency(totals.subtotal) },
    ...(totals.discountAmount > 0
      ? [{ label: "Discount", value: `-${pdfCurrency(totals.discountAmount)}` }]
      : []),
    ...(invoice.taxRate > 0
      ? [{ label: `Tax (${invoice.taxRate}%)`, value: pdfCurrency(totals.taxAmount) }]
      : []),
  ];
  const height = rows.length * 7 + 13;

  if (y + height > CONTENT_BOTTOM) {
    y = startContinuationPage(doc, invoice.invoiceNumber, true);
  }
  y += 5;

  const x = 112;
  const width = RIGHT - x;
  setDrawColor(doc, COLORS.border);
  doc.setLineWidth(0.3);
  doc.rect(x, y, width, height, "S");
  setTextColor(doc, COLORS.text);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);

  rows.forEach((row, index) => {
    const baseline = y + 6 + index * 7;
    doc.text(row.label, x + 5, baseline);
    doc.text(row.value, RIGHT - 4, baseline, { align: "right" });
  });

  const totalY = y + rows.length * 7 + 1;
  setFillColor(doc, COLORS.blue);
  doc.rect(x, totalY, width, 12, "F");
  setTextColor(doc, COLORS.white);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Grand Total", x + 5, totalY + 8);
  doc.text(pdfCurrency(totals.grandTotal), RIGHT - 4, totalY + 8, {
    align: "right",
  });
  return totalY + 16;
}

function drawNotes(doc: jsPDF, invoice: Invoice, y: number): number {
  if (!invoice.notes?.trim()) return y;
  const lines = doc.splitTextToSize(invoice.notes.trim(), RIGHT - LEFT - 8);
  const maxLines = 34;
  let currentY = y + 4;

  for (let index = 0; index < lines.length; index += maxLines) {
    const chunk = lines.slice(index, index + maxLines);
    const height = chunk.length * 4.5 + 13;
    if (currentY + height > CONTENT_BOTTOM) {
      currentY = startContinuationPage(doc, invoice.invoiceNumber, false);
    }

    setDrawColor(doc, COLORS.border);
    doc.setLineWidth(0.3);
    doc.rect(LEFT, currentY, RIGHT - LEFT, height, "S");
    setTextColor(doc, COLORS.text);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("Notes", LEFT + 4, currentY + 6);
    setTextColor(doc, COLORS.muted);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(chunk, LEFT + 4, currentY + 12);
    currentY += height + 5;
  }
  return currentY;
}

function drawPaymentFooter(doc: jsPDF, invoice: Invoice) {
  const paymentRows = [
    ["Bank", invoice.paymentDetails?.bankName],
    ["Account holder", invoice.paymentDetails?.accountHolderName],
    ["Account number", invoice.paymentDetails?.accountNumber],
    ["IFSC", invoice.paymentDetails?.ifscCode],
    ["UPI", invoice.paymentDetails?.upiId],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]?.trim()));

  setDrawColor(doc, COLORS.border);
  doc.setLineWidth(0.3);
  doc.line(LEFT, 249, RIGHT, 249);

  if (paymentRows.length) {
    setTextColor(doc, COLORS.text);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text("Payment Information", LEFT, 256);
    doc.setFontSize(7.5);

    paymentRows.forEach(([label, value], index) => {
      const y = 262 + index * 5;
      doc.text(`${label}:`, LEFT, y);
      doc.setFont("helvetica", "normal");
      setTextColor(doc, COLORS.muted);
      doc.text(doc.splitTextToSize(value, 75), LEFT + 26, y);
      doc.setFont("helvetica", "bold");
      setTextColor(doc, COLORS.text);
    });
  }

  setTextColor(doc, COLORS.navy);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(22);
  doc.text("Thank You!", RIGHT, 278, { align: "right" });
}

/**
 * Generates and downloads a print-ready invoice matching the HTML template.
 */
export function exportInvoiceToPdf(invoice: Invoice): void {
  const doc = new jsPDF({ format: "a4", orientation: "portrait", unit: "mm" });
  drawGradientHeader(doc, invoice.invoiceNumber);
  let y = drawBillingDetails(doc, invoice);
  y = drawTableHeader(doc, y);

  invoice.items.forEach((item, index) => {
    const lines = doc.splitTextToSize(item.description || "-", 80);
    let remainingLines = lines;
    let firstChunk = true;

    while (remainingLines.length > 0) {
      let availableHeight = CONTENT_BOTTOM - y;
      if (availableHeight < 13) {
        y = startContinuationPage(doc, invoice.invoiceNumber, true);
        availableHeight = CONTENT_BOTTOM - y;
      }

      const linesFit = Math.max(1, Math.floor((availableHeight - 5) / 4.5));
      const descriptionChunk = remainingLines.slice(0, linesFit);
      remainingLines = remainingLines.slice(descriptionChunk.length);
      const rowHeight = Math.max(12, descriptionChunk.length * 4.5 + 5);

      drawItemRow(
        doc,
        y,
        rowHeight,
        descriptionChunk,
        item,
        firstChunk,
        index % 2 === 1
      );
      y += rowHeight;
      firstChunk = false;
      if (remainingLines.length > 0) {
        y = startContinuationPage(doc, invoice.invoiceNumber, true);
      }
    }
  });

  y = drawSummary(doc, invoice, y);
  y = drawNotes(doc, invoice, y);

  if (y > 244) {
    startContinuationPage(doc, invoice.invoiceNumber, false);
  }
  drawPaymentFooter(doc, invoice);
  doc.save(`${invoice.invoiceNumber}.pdf`);
}
