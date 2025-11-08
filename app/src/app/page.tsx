import { format } from "date-fns";
import { getAccumulationLeaders } from "@/lib/nse";

export const dynamic = "force-dynamic";

const numberFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2,
});

const percentFormatter = new Intl.NumberFormat("en-IN", {
  style: "percent",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatDate(value: string) {
  return format(new Date(value), "dd MMM yyyy");
}

function formatMillions(value: number) {
  return `${numberFormatter.format(value / 1_000_000)} M`;
}

export default async function Home() {
  const { leaders, scannedDates } = await getAccumulationLeaders(10);

  const dateRangeLabel =
    scannedDates.length > 0
      ? `${formatDate(scannedDates[0])} → ${formatDate(
          scannedDates[scannedDates.length - 1],
        )}`
      : "No data loaded";

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <section className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-16">
        <header className="space-y-4">
          <p className="text-sm uppercase tracking-[0.4em] text-purple-400">
            NSE Stealth Accumulation Radar
          </p>
          <h1 className="text-3xl font-semibold sm:text-4xl">
            Top 10 stocks showing silent build-up by institutions
          </h1>
          <p className="max-w-3xl text-base text-zinc-300 sm:text-lg">
            Using the latest NSE CM UDiFF full bhavcopy data, this radar scans
            deliverable volumes, delivery concentration and positive price
            momentum over the last five trading sessions to surface securities
            where accumulation pressure is building up below the surface.
          </p>
          <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-400">
            <span>
              Data window:{" "}
              <span className="font-medium text-zinc-200">{dateRangeLabel}</span>
            </span>
            <span>
              Trading sessions analysed:{" "}
              <span className="font-medium text-zinc-200">
                {scannedDates.length}
              </span>
            </span>
          </div>
        </header>

        <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-xl backdrop-blur">
          <div className="grid grid-cols-[60px_140px_1fr_120px_150px_140px_140px_140px] gap-4 border-b border-white/10 bg-white/10 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-purple-200 sm:text-sm">
            <span>#</span>
            <span>Symbol</span>
            <span>Name</span>
            <span className="text-right">Score</span>
            <span className="text-right">Deliverable Qty</span>
            <span className="text-right">Avg Deliverable %</span>
            <span className="text-right">Avg Price Δ</span>
            <span className="text-right">Last Close</span>
          </div>
          <div className="divide-y divide-white/10">
            {leaders.map((entry, index) => (
              <details
                key={`${entry.symbol}-${entry.series}`}
                className="group"
                open={index === 0}
              >
                <summary className="grid cursor-pointer grid-cols-[60px_140px_1fr_120px_150px_140px_140px_140px] items-center gap-4 px-6 py-4 text-sm text-zinc-200 transition hover:bg-white/10 [&::-webkit-details-marker]:hidden">
                  <span className="text-lg font-semibold text-purple-300">
                    {index + 1}
                  </span>
                  <div className="flex flex-col">
                    <span className="font-semibold text-white">
                      {entry.symbol}
                    </span>
                    <span className="text-xs uppercase tracking-widest text-zinc-400">
                      {entry.series}
                    </span>
                  </div>
                  <span className="line-clamp-2 text-sm text-zinc-300">
                    {entry.security || "—"}
                  </span>
                  <span className="text-right text-base font-semibold text-emerald-300">
                    {numberFormatter.format(entry.score)}
                  </span>
                  <span className="text-right text-sm text-zinc-200">
                    {formatMillions(entry.totalDeliverableQty)}
                  </span>
                  <span className="text-right text-sm text-zinc-200">
                    {percentFormatter.format(entry.averageDeliverablePercent / 100)}
                  </span>
                  <span
                    className={`text-right text-sm ${
                      entry.averagePriceChangePercent >= 0
                        ? "text-emerald-300"
                        : "text-rose-300"
                    }`}
                  >
                    {percentFormatter.format(entry.averagePriceChangePercent)}
                  </span>
                  <span className="text-right text-sm text-zinc-200">
                    ₹{numberFormatter.format(entry.lastClosePrice)}
                  </span>
                </summary>
                <div className="space-y-4 bg-black/30 px-6 pb-6 pt-2 text-sm text-zinc-200">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400">
                    <span>
                      Last seen:{" "}
                      <span className="font-medium text-zinc-100">
                        {formatDate(entry.lastTradeDate)}
                      </span>
                    </span>
                    <span>
                      Avg turnover:{" "}
                      <span className="font-medium text-zinc-100">
                        ₹{numberFormatter.format(entry.averageTurnoverLacs)} L
                      </span>
                    </span>
                    <span>
                      Trading sessions captured:{" "}
                      <span className="font-medium text-zinc-100">
                        {entry.records.length}
                      </span>
                    </span>
                  </div>
                  <div className="overflow-hidden rounded-xl border border-white/10">
                    <table className="w-full text-xs text-zinc-100 sm:text-sm">
                      <thead className="bg-white/10 uppercase tracking-[0.2em] text-purple-200">
                        <tr>
                          <th className="px-3 py-2 text-left">Date</th>
                          <th className="px-3 py-2 text-right">Delivery %</th>
                          <th className="px-3 py-2 text-right">Delivery Qty</th>
                          <th className="px-3 py-2 text-right">Tot Qty</th>
                          <th className="px-3 py-2 text-right">Turnover L</th>
                          <th className="px-3 py-2 text-right">Price Δ%</th>
                          <th className="px-3 py-2 text-right">Close</th>
                          <th className="px-3 py-2 text-right">Score</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {entry.records.map((day) => (
                          <tr key={`${entry.symbol}-${day.tradeDate}`}>
                            <td className="px-3 py-2 text-left">
                              {formatDate(day.tradeDate)}
                            </td>
                            <td className="px-3 py-2 text-right">
                              {percentFormatter.format(day.deliverablePercent / 100)}
                            </td>
                            <td className="px-3 py-2 text-right">
                              {formatMillions(day.deliverableQty)}
                            </td>
                            <td className="px-3 py-2 text-right">
                              {formatMillions(day.totalTradedQty)}
                            </td>
                            <td className="px-3 py-2 text-right">
                              ₹{numberFormatter.format(day.turnoverLacs)}
                            </td>
                            <td
                              className={`px-3 py-2 text-right ${
                                day.priceChangePercent >= 0
                                  ? "text-emerald-300"
                                  : "text-rose-300"
                              }`}
                            >
                              {percentFormatter.format(day.priceChangePercent)}
                            </td>
                            <td className="px-3 py-2 text-right">
                              ₹{numberFormatter.format(day.closePrice)}
                            </td>
                            <td className="px-3 py-2 text-right text-emerald-200">
                              {numberFormatter.format(day.dailyScore)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-xs text-zinc-400">
                    Accumulation score blends deliverable quantity (in millions
                    of shares), delivery concentration, positive price action
                    and turnover intensity. Higher values suggest persistent
                    buying where stock supply is being absorbed quietly.
                  </p>
                </div>
              </details>
            ))}
            {!leaders.length && (
              <div className="px-6 py-12 text-center text-sm text-zinc-400">
                No securities qualified during the analysed window.
              </div>
            )}
          </div>
        </section>

        <footer className="text-xs text-zinc-400">
          <p>
            Data sourced live from NSE archives (sec_bhavdata_full). Delivery
            metrics are indicative only and should be paired with on-chain order
            book / block deal intelligence before making allocation decisions.
          </p>
        </footer>
      </section>
    </main>
  );
}
