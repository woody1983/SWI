import { api } from "@/lib/api";
import { TopPanel } from "@/components/dashboard/TopPanel";
import { FullSkuTable } from "@/components/dashboard/FullSkuTable";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  let data;
  try {
    data = await api.getDashboardSignals();
  } catch {
    return (
      <main className="mx-auto max-w-6xl px-4 py-8">
        <p className="text-red-600">
          Failed to load dashboard data. Is the backend running on port 8000?
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Shopping Wave Index
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Real-time surge detection across SKUs and states
          </p>
        </div>
        <a
          href="/admin"
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Admin
        </a>
      </div>

      <TopPanel items={data.top_panel} />
      <FullSkuTable items={data.full_list} />
    </main>
  );
}
