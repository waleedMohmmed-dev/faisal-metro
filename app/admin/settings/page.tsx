import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { adminGetAllSettings } from "./actions";
import { AdminSettingsForm } from "./settings-form";

export default async function AdminSettingsPage() {
  const settings = await adminGetAllSettings();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="إعدادات المتجر"
        description="إدارة معلومات المتجر، أرقام التواصل، رسائل التوصيل، وأوقات العمل."
        action={null}
      />

      <AdminSettingsForm initialSettings={settings} />
    </div>
  );
}
