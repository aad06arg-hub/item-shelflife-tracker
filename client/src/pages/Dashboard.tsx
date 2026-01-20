import { useItems } from "@/hooks/use-items";
import { getStatus } from "@/components/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, CheckCircle, Clock, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: items, isLoading } = useItems();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const safeCount = items?.filter(i => getStatus(i.validityEndDate) === 'safe').length || 0;
  const expiringCount = items?.filter(i => getStatus(i.validityEndDate) === 'expiring').length || 0;
  const expiredCount = items?.filter(i => getStatus(i.validityEndDate) === 'expired').length || 0;

  const chartData = [
    { name: 'Safe', count: safeCount, color: '#10b981' }, // emerald-500
    { name: 'Expiring', count: expiringCount, color: '#f59e0b' }, // amber-500
    { name: 'Expired', count: expiredCount, color: '#ef4444' }, // red-500
  ];

  return (
    <div className="space-y-8 animate-enter">
      <div>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">Overview</h1>
        <p className="text-muted-foreground mt-2">Track your inventory health and minimize waste.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Safe Items" 
          count={safeCount} 
          icon={CheckCircle} 
          color="text-emerald-500" 
          bgColor="bg-emerald-50"
          borderColor="border-emerald-100"
        />
        <StatCard 
          title="Expiring Soon" 
          count={expiringCount} 
          icon={Clock} 
          color="text-amber-500" 
          bgColor="bg-amber-50"
          borderColor="border-amber-100"
          highlight
        />
        <StatCard 
          title="Expired" 
          count={expiredCount} 
          icon={AlertTriangle} 
          color="text-red-500" 
          bgColor="bg-red-50"
          borderColor="border-red-100"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chart Section */}
        <Card className="glass-panel border-none shadow-lg">
          <CardHeader>
            <CardTitle>Inventory Status</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Quick Actions / Recent Activity */}
        <Card className="glass-panel border-none shadow-lg flex flex-col justify-between">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Link href="/items?status=expiring">
              <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 hover:bg-amber-50 transition-colors cursor-pointer group flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-100 rounded-lg text-amber-600">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-amber-900">View Expiring Items</h3>
                    <p className="text-sm text-amber-700">Check what needs to be used soon</p>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-amber-400 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            <Link href="/upload">
              <div className="p-4 rounded-xl border border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors cursor-pointer group flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/20 rounded-lg text-primary">
                    <UploadIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">Import CSV</h3>
                    <p className="text-sm text-muted-foreground">Bulk add items from file</p>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-primary/50 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, count, icon: Icon, color, bgColor, borderColor, highlight }: any) {
  return (
    <div className={`p-6 rounded-2xl border ${borderColor} ${bgColor} transition-transform hover:-translate-y-1 duration-300 ${highlight ? 'shadow-lg shadow-amber-500/10 ring-2 ring-amber-500/20' : 'shadow-sm'}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className={`font-medium ${color}`}>{title}</h3>
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      <p className="text-4xl font-display font-bold text-gray-900">{count}</p>
    </div>
  );
}

function UploadIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" x2="12" y1="3" y2="15" />
    </svg>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8 p-6">
      <div className="space-y-2">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-4 w-64" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Skeleton className="h-[350px] rounded-2xl" />
        <Skeleton className="h-[350px] rounded-2xl" />
      </div>
    </div>
  );
}
