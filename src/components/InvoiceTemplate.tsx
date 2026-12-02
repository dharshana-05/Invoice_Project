import { Invoice } from "@/types/invoice";
import {
  calculateInvoiceTotals,
  calculateLineAmount,
  formatCurrency,
} from "@/lib/calculations";

interface InvoiceTemplateProps {
  invoice: Invoice;
}

export function InvoiceTemplate({ invoice }: InvoiceTemplateProps) {
  const totals = calculateInvoiceTotals(
    invoice.items,
    invoice.taxRate,
    invoice.discountAmount
  );
  const paymentRows = [
    ["Bank", invoice.paymentDetails?.bankName],
    ["Account holder", invoice.paymentDetails?.accountHolderName],
    ["Account number", invoice.paymentDetails?.accountNumber],
    ["IFSC", invoice.paymentDetails?.ifscCode],
    ["UPI", invoice.paymentDetails?.upiId],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]?.trim()));
  const hasBusinessDetails = [
    invoice.businessName,
    invoice.businessPhone,
    invoice.businessEmail,
    invoice.businessAddress,
  ].some((value) => Boolean(value?.trim()));

  return (
    <article className="invoice-sheet overflow-hidden border border-slate-300 bg-white text-[#444]">
      <header className="invoice-header relative isolate h-[190px] overflow-hidden bg-gradient-to-r from-[#08234f] via-[#0b3f7d] to-[#3982c4] px-7 pt-8 text-white sm:px-10 sm:pt-10">
        <div className="relative z-10 flex items-start justify-between gap-5">
          <h1 className="text-3xl font-bold tracking-[0.08em] sm:text-4xl">
            INVOICE
          </h1>
          <p className="pt-2 text-right text-sm font-semibold sm:text-base">
            NO: {invoice.invoiceNumber}
          </p>
        </div>
        <svg
          className="pointer-events-none absolute inset-x-0 bottom-0 h-full w-full"
          viewBox="0 0 1000 220"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 132 C145 78 245 137 395 108 C560 76 682 101 1000 62 L1000 220 L0 220 Z"
            fill="#3982c4"
            fillOpacity="0.62"
          />
          <path
            d="M0 159 C145 105 246 164 398 136 C561 104 684 132 1000 91 L1000 220 L0 220 Z"
            fill="#ffffff"
          />
        </svg>
      </header>

      <div className="flex flex-1 flex-col space-y-7 px-6 pb-8 pt-3 sm:px-10 sm:pb-10">
        <section className={`grid gap-6 ${hasBusinessDetails ? "sm:grid-cols-2" : "grid-cols-1"}`}>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-slate-700">Bill To</h2>
            <div className="mt-2 space-y-1 text-sm leading-5 text-slate-600">
              <p className="break-words text-base font-semibold text-slate-800">
                {invoice.clientName}
              </p>
              {invoice.clientPhone && <p>{invoice.clientPhone}</p>}
              {invoice.clientEmail && <p className="break-all">{invoice.clientEmail}</p>}
              {invoice.clientAddress && (
                <p className="whitespace-pre-line">{invoice.clientAddress}</p>
              )}
            </div>
          </div>
          {hasBusinessDetails && (
            <div className="min-w-0 sm:text-right">
              <h2 className="text-sm font-bold text-slate-700">From</h2>
              <div className="mt-2 space-y-1 text-sm leading-5 text-slate-600">
                {invoice.businessName && (
                  <p className="break-words text-base font-semibold text-slate-800">
                    {invoice.businessName}
                  </p>
                )}
                {invoice.businessPhone && <p>{invoice.businessPhone}</p>}
                {invoice.businessEmail && (
                  <p className="break-all">{invoice.businessEmail}</p>
                )}
                {invoice.businessAddress && (
                  <p className="whitespace-pre-line">{invoice.businessAddress}</p>
                )}
              </div>
            </div>
          )}
        </section>

        <section className="flex flex-wrap gap-x-10 gap-y-2 border-y border-slate-200 py-3 text-sm">
          <p>
            <span className="font-semibold text-slate-700">Invoice date:</span>{" "}
            <span className="text-slate-600">{invoice.issueDate}</span>
          </p>
          <p>
            <span className="font-semibold text-slate-700">Due date:</span>{" "}
            <span className="text-slate-600">{invoice.dueDate}</span>
          </p>
        </section>

        <section className="overflow-hidden border border-slate-300">
          <table className="w-full table-fixed border-collapse text-left text-xs sm:text-sm">
            <colgroup>
              <col className="w-[52%]" />
              <col className="w-[12%]" />
              <col className="w-[18%]" />
              <col className="w-[18%]" />
            </colgroup>
            <thead className="bg-[#0b3f7d] text-white">
              <tr>
                <th className="border border-[#0b3f7d] px-2 py-2.5 font-semibold sm:px-3">
                  Description
                </th>
                <th className="border border-[#0b3f7d] px-1.5 py-2.5 text-center font-semibold sm:px-2">
                  Qty
                </th>
                <th className="border border-[#0b3f7d] px-1.5 py-2.5 text-right font-semibold sm:px-2">
                  Unit Price
                </th>
                <th className="border border-[#0b3f7d] px-1.5 py-2.5 text-right font-semibold sm:px-2">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item) => (
                <tr key={item.id} className="bg-white">
                  <td className="break-words border border-slate-300 px-2 py-2.5 sm:px-3">
                    {item.description}
                  </td>
                  <td className="border border-slate-300 px-1.5 py-2.5 text-center sm:px-2">
                    {item.quantity}
                  </td>
                  <td className="break-words border border-slate-300 px-1.5 py-2.5 text-right sm:px-2">
                    {formatCurrency(item.unitPrice)}
                  </td>
                  <td className="break-words border border-slate-300 px-1.5 py-2.5 text-right sm:px-2">
                    {formatCurrency(calculateLineAmount(item.quantity, item.unitPrice))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="flex justify-end">
          <div className="w-full sm:max-w-[320px]">
            <div className="space-y-2.5 px-1 py-1 text-sm">
              <div className="flex justify-between gap-4">
                <span>Subtotal</span>
                <span>{formatCurrency(totals.subtotal)}</span>
              </div>
              {totals.discountAmount > 0 && (
                <div className="flex justify-between gap-4">
                  <span>Discount</span>
                  <span>-{formatCurrency(totals.discountAmount)}</span>
                </div>
              )}
              {invoice.taxRate > 0 && (
                <div className="flex justify-between gap-4">
                  <span>Tax ({invoice.taxRate}%)</span>
                  <span>{formatCurrency(totals.taxAmount)}</span>
                </div>
              )}
            </div>
            <div className="mt-3 flex justify-between gap-4 bg-[#0b3f7d] px-4 py-3 text-sm font-bold text-white">
              <span>Grand Total</span>
              <span>{formatCurrency(totals.grandTotal)}</span>
            </div>
          </div>
        </section>

        {invoice.notes && (
          <section className="border-t border-slate-200 pt-4 text-sm">
            <h2 className="font-bold text-slate-700">Notes</h2>
            <p className="mt-1 whitespace-pre-line leading-6 text-slate-600">
              {invoice.notes}
            </p>
          </section>
        )}

        {paymentRows.length > 0 && (
          <section className="border-t border-slate-200 pt-4 text-sm">
            <h2 className="font-bold text-slate-700">Payment Information</h2>
            <dl className="mt-2 grid gap-x-5 gap-y-1 sm:grid-cols-2">
              {paymentRows.map(([label, value]) => (
                <div className="flex gap-2" key={label}>
                  <dt className="font-semibold text-slate-600">{label}:</dt>
                  <dd className="break-all text-slate-600">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <footer className="mt-auto flex justify-end border-t border-slate-200 pt-4">
          <p className="text-2xl font-medium tracking-wide text-[#08234f] sm:text-3xl">
            Thank You!
          </p>
        </footer>
      </div>
    </article>
  );
}
