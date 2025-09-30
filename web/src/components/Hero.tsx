import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Hero() {
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  return (
    <div className="bg-gradient-to-b from-gray-200 to-white py-16">
      <div className="max-w-6xl mx-auto px-4 text-center">
        <h1 className="text-4xl md:text-6xl font-extrabold text-gray-800">
          Find Your Dream Job or Perfect Candidate
        </h1>
        <p className="mt-4 text-gray-600">Connect with thousands of employers and job seekers on our platform</p>
        <div className="mt-8 flex gap-3 justify-center">
          <input className="input max-w-2xl" placeholder="Job title or keyword" value={q} onChange={e=>setQ(e.target.value)} />
          <button className="btn-primary" onClick={()=> navigate(`/findwork?q=${encodeURIComponent(q)}`)}>Search Jobs</button>
        </div>
      </div>
    </div>
  );
}
