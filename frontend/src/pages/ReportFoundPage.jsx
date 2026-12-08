import { DashboardLayout } from '../components/DashboardLayout.jsx';
import { ReportForm } from '../components/ReportForm.jsx';
import { foundApi } from '../services/api.js';

export default function ReportFoundPage() {
  return (
    <DashboardLayout
      title="Report Found Item"
      subtitle="Share where and when you found an item so Back2You can match it with its owner."
    >
      <div className="form-page-wrap">
        <ReportForm mode="found" onSubmitReport={(payload) => foundApi.create(payload)} />
      </div>
    </DashboardLayout>
  );
}
