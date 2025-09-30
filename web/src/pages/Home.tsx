import Hero from '../components/Hero';

export default function Home() {
  return (
    <div>
      <Hero />
      <div className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold text-center">Why Choose <span className="text-primary">JobFindr</span></h2>
        <div className="grid md:grid-cols-3 gap-6 mt-8">
          <div className="card">
            <h3 className="font-semibold text-lg">Diverse Opportunities</h3>
            <p className="text-gray-600 mt-2">Access thousands of job listings across various industries and experience levels.</p>
          </div>
          <div className="card">
            <h3 className="font-semibold text-lg">Top Companies</h3>
            <p className="text-gray-600 mt-2">Connect with leading companies, from innovative startups to Fortune 500 corporations.</p>
          </div>
          <div className="card">
            <h3 className="font-semibold text-lg">Talent Pool</h3>
            <p className="text-gray-600 mt-2">Employers can access a diverse pool of qualified candidates for their open positions.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
