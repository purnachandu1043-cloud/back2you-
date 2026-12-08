import { DashboardLayout } from '../components/DashboardLayout.jsx';
import { ReportForm } from '../components/ReportForm.jsx';
import { lostApi } from '../services/api.js';

export default function ReportLostPage() {
  return (
    <DashboardLayout
      title="Report Lost Item"
      subtitle="Provide clear public details and optional private identifiers to help match your lost item."
    >
      <div className="form-page-wrap">
        <ReportForm mode="lost" onSubmitReport={(payload) => lostApi.create(payload)} />
      </div>
    </DashboardLayout>
  );
}
