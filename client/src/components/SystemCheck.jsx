import { useQuery } from '@tanstack/react-query';
import api from '../lib/api.js';
import { Badge } from './ui/index.js';
import { Server, Cpu } from 'lucide-react';

export default function SystemCheck() {
  const server = useQuery({
    queryKey: ['health'],
    queryFn: async () => (await api.get('/health')).data,
    retry: false,
  });
  const ml = useQuery({
    queryKey: ['health-ml'],
    queryFn: async () => (await api.get('/health/ml')).data,
    retry: false,
  });

  const serverOk = server.data?.data?.status === 'ok';
  const mlOk = ml.data?.data?.mlService === 'up';

  return (
    <ul className="space-y-3">
      <li className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
            <Server className="h-4 w-4" />
          </div>
          <div>
            <span className="text-xs font-bold text-navy-900 block">Express API Server</span>
            <span className="text-[11px] text-slate-500">Port 5000 · MongoDB MERN Stack</span>
          </div>
        </div>
        <Badge
          variant={serverOk ? 'success' : server.isLoading ? 'warning' : 'danger'}
          className="!py-1 !px-2.5 font-medium"
        >
          {server.isLoading ? 'checking...' : serverOk ? 'Operational' : 'Unavailable'}
        </Badge>
      </li>

      <li className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-50 text-cyan-600">
            <Cpu className="h-4 w-4" />
          </div>
          <div>
            <span className="text-xs font-bold text-navy-900 block">FastAPI TOPSIS Service</span>
            <span className="text-[11px] text-slate-500">Port 8000 · Internal Key Verified</span>
          </div>
        </div>
        <Badge
          variant={mlOk ? 'success' : ml.isLoading ? 'warning' : 'danger'}
          className="!py-1 !px-2.5 font-medium"
        >
          {ml.isLoading ? 'checking...' : mlOk ? 'Operational' : 'Unavailable'}
        </Badge>
      </li>
    </ul>
  );
}
