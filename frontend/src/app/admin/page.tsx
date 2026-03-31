import { api } from "@/lib/api";
import { ThresholdConfigForm } from "@/components/admin/ThresholdConfig";
import { SkuDescEditor } from "@/components/admin/SkuDescEditor";
import { MockDataReloader } from "@/components/admin/MockDataReloader";
import { AgentLogViewer } from "@/components/admin/AgentLogViewer";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  let config;
  let skus;
  try {
    [config, skus] = await Promise.all([api.getConfig(), api.getSkus()]);
  } catch {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        <p className="text-red-600">
          Failed to load admin data. Is the backend running on port 8000?
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Configure thresholds, edit descriptions, manage mock data
          </p>
        </div>
        <a
          href="/"
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          ← Dashboard
        </a>
      </div>

      <ThresholdConfigForm initial={config} />
      <SkuDescEditor initialSkus={skus} />
      <MockDataReloader />
      <AgentLogViewer />
    </main>
  );
}
