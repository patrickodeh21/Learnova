import Layout from '../components/Layout'

export default function NotFound() {
  return (
    <Layout>
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-6xl font-bold text-amber-primary mb-4">404</h1>
          <h2 className="heading-2 mb-2">Page Not Found</h2>
          <p className="text-text-muted mb-6">The page you're looking for doesn't exist.</p>
          <a href="/dashboard" className="btn-primary">
            Go Home
          </a>
        </div>
      </div>
    </Layout>
  )
}
