import type { PaymentReceipt } from "@/lib/types";

function ascii(value: string): string {
  return value.normalize("NFKD").replace(/[^\x20-\x7E]/g, "?").replace(/([\\()])/g, "\\$1");
}

function wrap(value: string, limit = 84): string[] {
  const words = value.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? line + " " + word : word;
    if (next.length > limit && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

/** Build a small, dependency-free PDF receipt from the verified backend receipt response. */
export function downloadPaymentReceipt(receipt: PaymentReceipt): void {
  const money = new Intl.NumberFormat("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    .format(receipt.amount) + " " + receipt.currency.toUpperCase();
  const clinic = receipt.clinic
    ? [receipt.clinic.name, receipt.clinic.address, receipt.clinic.city].filter(Boolean).join(", ")
    : "Not specified";
  const lines = [
    "MEDORA | PAYMENT RECEIPT",
    "Receipt reference: " + receipt.receiptNumber,
    "Transaction reference: " + receipt.transactionId,
    "Payment confirmed: " + new Date(receipt.paidAt).toLocaleString("en-GB"),
    "",
    "PATIENT",
    "Name: " + receipt.patient.name,
    "Email: " + receipt.patient.email,
    "",
    "SPECIALIST",
    "Doctor: " + receipt.doctor.name,
    "Registration / licence: " + receipt.doctor.registrationNumber,
    "Department: " + receipt.doctor.department,
    "",
    "APPOINTMENT",
    "Appointment ID: " + receipt.appointment.id,
    "Date and time: " + new Date(receipt.appointment.startAt).toLocaleString("en-GB"),
    "Mode: " + (receipt.appointment.mode === "ONLINE" ? "Online / video consultation" : "In-person consultation"),
    "Clinic: " + clinic,
    "Reason: " + receipt.appointment.reason,
    "",
    "PAYMENT SUMMARY",
    "Consultation fee: " + money,
    "Amount paid: " + money,
    "Payment status: PAID",
    "",
    "This receipt confirms a payment recorded by Medora's verified payment service.",
    "Keep this receipt with your appointment records.",
  ].flatMap((line) => wrap(ascii(line)));

  const stream = [
    "BT",
    "/F1 11 Tf",
    "48 744 Td",
    "15 TL",
    ...lines.map((line, index) => (index === 0 ? "(" + ascii(line) + ") Tj" : "T* (" + ascii(line) + ") Tj")),
    "ET",
  ].join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Length " + stream.length + " >>\nstream\n" + stream + "\nendstream",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += (index + 1) + " 0 obj\n" + object + "\nendobj\n";
  });
  const xrefOffset = pdf.length;
  pdf += "xref\n0 " + (objects.length + 1) + "\n";
  pdf += "0000000000 65535 f \n";
  for (const offset of offsets.slice(1)) pdf += String(offset).padStart(10, "0") + " 00000 n \n";
  pdf += "trailer\n<< /Size " + (objects.length + 1) + " /Root 1 0 R >>\nstartxref\n" + xrefOffset + "\n%%EOF";
  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "medora-payment-receipt-" + receipt.receiptNumber.slice(-8) + ".pdf";
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
