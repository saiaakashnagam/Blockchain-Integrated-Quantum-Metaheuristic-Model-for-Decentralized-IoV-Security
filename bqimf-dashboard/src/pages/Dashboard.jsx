import React from 'react';
import MetricCard from '../components/ui/MetricCard';
import ChartCard from '../components/ui/ChartCard';
import { 
  MdComputer, MdSecurity, MdWarning, MdGavel,
  MdPieChart, MdAnalytics, MdSpeed, MdDataUsage
} from 'react-icons/md';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, ComposedChart
} from 'recharts';

const Dashboard = () => {
  // Mock Data
  const modelComparison = [
    { name: 'Traditional', accuracy: 78, f1: 75, latency: 120 },
    { name: 'Bayesian', accuracy: 82, f1: 80, latency: 95 },
    { name: 'SVM', accuracy: 85, f1: 84, latency: 150 },
    { name: 'Random Forest', accuracy: 88, f1: 87, latency: 140 },
    { name: 'Deep Learning', accuracy: 92, f1: 91, latency: 250 },
    { name: 'Blockchain-only', accuracy: 80, f1: 79, latency: 300 },
    { name: 'BQIMF (Proposed)', accuracy: 98.5, f1: 98.2, latency: 85 },
  ];

  const trustDistribution = [
    { range: '0.0-0.2', count: 12 },
    { range: '0.2-0.4', count: 25 },
    { range: '0.4-0.6', count: 45 },
    { range: '0.6-0.8', count: 120 },
    { range: '0.8-1.0', count: 850 },
  ];

  const maliciousTrends = [
    { time: '00:00', events: 12 },
    { time: '04:00', events: 5 },
    { time: '08:00', events: 45 },
    { time: '12:00', events: 80 },
    { time: '16:00', events: 65 },
    { time: '20:00', events: 25 },
  ];

  const farFrrData = [
    { threshold: 0.1, far: 85, frr: 2 },
    { threshold: 0.3, far: 45, frr: 5 },
    { threshold: 0.5, far: 20, frr: 15 },
    { threshold: 0.7, far: 5, frr: 45 },
    { threshold: 0.9, far: 1, frr: 85 },
  ];

  const accessData = [
    { name: 'Granted', value: 8450, color: '#10b981' },
    { name: 'Denied', value: 1250, color: '#ef4444' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">IoV Security Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Real-time overview of the BQIMF network</p>
        </div>
        <div className="flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-lg text-sm font-medium border border-blue-100">
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
          Network Active
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Total Nodes" value="1,052" icon={MdComputer} trend="up" trendValue="12%" />
        <MetricCard title="Benign Nodes" value="850" icon={MdSecurity} trend="up" trendValue="5%" />
        <MetricCard title="Malicious Nodes" value="202" icon={MdWarning} trend="down" trendValue="2%" />
        <MetricCard title="Avg Trust Score" value="0.87" icon={MdAnalytics} trend="up" trendValue="0.05" />
        
        <MetricCard title="System Accuracy" value="98.5%" icon={MdPieChart} />
        <MetricCard title="F1-Score" value="98.2%" icon={MdSpeed} />
        <MetricCard title="FAR / FRR" value="1.2% / 1.5%" icon={MdDataUsage} />
        <MetricCard title="Blockchain Logs" value="24,592" icon={MdGavel} trend="up" trendValue="1k+" />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Accuracy Comparison Across Models">
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={modelComparison} margin={{ top: 20, right: 30, left: 0, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={60} tick={{fontSize: 12}} />
                <YAxis domain={[0, 100]} tick={{fontSize: 12}} />
                <Tooltip cursor={{fill: '#F3F4F6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="accuracy" fill="#3B82F6" radius={[4, 4, 0, 0]} name="Accuracy (%)">
                  {modelComparison.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.name.includes('BQIMF') ? '#2563EB' : '#93C5FD'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Malicious Activity Trends (24h)">
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={maliciousTrends} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorEvents" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="time" tick={{fontSize: 12}} />
                <YAxis tick={{fontSize: 12}} />
                <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Area type="monotone" dataKey="events" stroke="#EF4444" strokeWidth={3} fillOpacity={1} fill="url(#colorEvents)" name="Detected Attacks" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Latency Comparison (ms)">
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={modelComparison} margin={{ top: 20, right: 30, left: 0, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={60} tick={{fontSize: 12}} />
                <YAxis tick={{fontSize: 12}} />
                <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="latency" barSize={30} fill="#10B981" radius={[4, 4, 0, 0]} name="Latency (ms)">
                  {modelComparison.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.name.includes('BQIMF') ? '#059669' : '#6EE7B7'} />
                  ))}
                </Bar>
                <Line type="monotone" dataKey="latency" stroke="#047857" strokeWidth={2} dot={{r: 4}} activeDot={{r: 6}} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Access Control Requests">
          <div className="h-80 w-full flex justify-center items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={accessData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                  label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {accessData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="FAR vs FRR Analysis">
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={farFrrData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="threshold" label={{ value: 'Trust Threshold', position: 'insideBottomRight', offset: -5 }} tick={{fontSize: 12}} />
                <YAxis label={{ value: 'Rate (%)', angle: -90, position: 'insideLeft' }} tick={{fontSize: 12}} />
                <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Legend verticalAlign="top" height={36}/>
                <Line type="monotone" dataKey="far" stroke="#F59E0B" name="False Acceptance Rate" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
                <Line type="monotone" dataKey="frr" stroke="#3B82F6" name="False Rejection Rate" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Trust Score Distribution">
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trustDistribution} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="range" tick={{fontSize: 12}} />
                <YAxis tick={{fontSize: 12}} />
                <Tooltip cursor={{fill: '#F3F4F6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="count" fill="#8B5CF6" radius={[4, 4, 0, 0]} name="Node Count" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

      </div>
    </div>
  );
};

export default Dashboard;
