import { AlertCircle } from 'lucide-react';

export default function ErrorState({ message, action, title = 'Unable to load content' }) {
  return (
    <div className="rounded-2xl bg-rose-50/70 border border-rose-200/80 p-6 text-center max-w-lg mx-auto my-6">
      <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-rose-100 text-rose-600">
        <AlertCircle className="h-5 w-5" />
      </div>
      <h4 className="text-sm font-semibold text-rose-900">{title}</h4>
      <p className="mt-1 text-sm text-rose-700">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
