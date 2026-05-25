import { Award, Download } from 'lucide-react'

export default function Certificates() {
  const certificates = [
    {
      id: 1,
      course: 'UI/UX Design Masterclass',
      completedDate: '2026-04-15',
      certificateNumber: 'CERT-2026-001',
    },
    {
      id: 2,
      course: 'JavaScript Fundamentals',
      completedDate: '2026-03-20',
      certificateNumber: 'CERT-2026-002',
    },
  ]

  return (
      <div className="max-w-4xl mx-auto p-4 md:p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="heading-1 mb-2">Certificates</h1>
          <p className="text-text-secondary">Your earned certificates and achievements</p>
        </div>

        {/* Certificates List */}
        {certificates.length > 0 && (
          <div className="space-y-4">
            {certificates.map((cert) => (
              <div key={cert.id} className="card flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-primary/20 rounded-button flex items-center justify-center">
                    <Award size={24} className="text-amber-primary" />
                  </div>
                  <div>
                    <h3 className="heading-3">{cert.course}</h3>
                    <p className="text-sm text-text-muted">
                      Completed on {new Date(cert.completedDate).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-text-muted mt-1">{cert.certificateNumber}</p>
                  </div>
                </div>
                <button className="btn-secondary inline-flex items-center">
                  <Download size={16} />
                  Download
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {certificates.length === 0 && (
          <div className="text-center py-12">
            <Award size={48} className="mx-auto mb-4 text-text-muted opacity-50" />
            <p className="text-text-muted mb-6">No certificates yet. Complete courses to earn certificates!</p>
          </div>
        )}
      </div>
  )
}
