import { Link } from 'react-router-dom';
import SaveButton from './SaveButton';
import Avatar from './Avatar';

function Badge({ children }: any) {
  return <span className="px-2 py-0.5 text-xs rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">{children}</span>;
}

export default function JobCard({ job }: any) {
  
  const posted = job.createdAt ? new Date(job.createdAt) : null;
  const when = posted ? new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
    .format(Math.round((+posted - Date.now()) / (1000*60*60*24)), 'day') : '';

  const comments = job.commentCount ?? job.commentsCount ?? 0;      // au cas où tu renvoies ce champ
  const applicants = job.applicantCount ?? job.applicantsCount ?? 0; // idem

  return (
    <Link to={`/jobs/${job._id}`} className="group rounded-2xl border p-4 bg-white hover:shadow-lg transition">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar user={job.createdBy} size={36} />
          <div>
            <div className="font-semibold leading-5">{job.title}</div>
            <div className="text-xs text-gray-500">
              {job.createdBy?.name || '—'} · {applicants} Applicant{applicants>1?'s':''}
            </div>
            <div className="mt-2 flex flex-wrap gap-1">
        {job.skills?.map((s:string) => <span key={s} className="px-2 py-0.5 bg-gray-100 rounded-full text-xs">{s}</span>)}
      </div>
          </div>
        </div>
        <SaveButton jobId={job._id} />
      </div>

      <div className="mt-3 text-gray-600 line-clamp-3">{job.description}</div>

      <div className="mt-3 flex items-center gap-2 flex-wrap">
        <Badge>{job.employmentType}</Badge>
        {job.tags?.slice(0,3).map((t:string) => (
          <span key={t} className="px-2 py-0.5 text-xs rounded-full bg-gray-100">{t}</span>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-1">
            {/* £ / € affichage simple si tu envoies salary */}
            {job.salary?.amount ? (
              <>
                <span className="font-medium text-gray-700">
                  {new Intl.NumberFormat().format(job.salary.amount)}
                </span>
                <span>/{job.salary?.period === 'pa' ? 'pa' : 'ph'}</span>
              </>
            ) : <span className="text-gray-400">—</span>}
          </div>
          <div>{job.location?.city}, {job.location?.country}</div>
        </div>

        <div className="flex items-center gap-4">
          {/* Comment count (lien ancres vers la zone commentaires du détail) */}
          <Link to={`/jobs/${job._id}#comments`} className="flex items-center gap-1 hover:text-indigo-600">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M20 15.5c0 .83-.67 1.5-1.5 1.5H8l-4 4V6.5C4 5.67 4.67 5 5.5 5h13c.83 0 1.5.67 1.5 1.5v9Z"/>
            </svg>
            {comments}
          </Link>
          <span>{when}</span>
        </div>
      </div>
    </Link>
  );
}
