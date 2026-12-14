import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { X } from 'lucide-react';

interface DeviceChartDatum {
  name: string;
  jumlah: number;
}

interface ProblemChartDatum {
  name: string;
  value: number;
}

interface ChartsSectionProps {
  deviceChartData: DeviceChartDatum[];
  problemChartData: ProblemChartDatum[];
  selectedDevice: string;
  onSelectDevice: (device: string) => void;
}

const CHART_COLORS = [
  '#2563eb',
  '#0891b2',
  '#4f46e5',
  '#d97706',
  '#059669',
  '#dc2626',
  '#7c3aed',
];

const PROBLEM_COLORS = ['#dc2626', '#1e293b', '#d97706', '#2563eb', '#64748b'];

export function ChartsSection({
  deviceChartData,
  problemChartData,
  selectedDevice,
  onSelectDevice,
}: ChartsSectionProps) {
  const handleBarClick = (entry: { name?: string; payload?: { name?: string } }) => {
    const clickedName = entry?.name ?? entry?.payload?.name;
    if (clickedName) {
      onSelectDevice(selectedDevice === clickedName ? 'Semua' : clickedName);
    }
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 bg-white rounded-xl p-6 border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Distribusi Pengajuan per Jenis Perangkat
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Klik batang grafik untuk memfilter tabel berdasarkan jenis perangkat
            </p>
          </div>
          {selectedDevice !== 'Semua' && (
            <button
              type="button"
              onClick={() => onSelectDevice('Semua')}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <span>Filter: {selectedDevice}</span>
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="h-72 w-full">
          {deviceChartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-slate-400">
              Belum ada data perangkat untuk ditampilkan.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={deviceChartData}
                layout="vertical"
                margin={{ top: 4, right: 24, left: 8, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={true}
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={120}
                  tick={{ fontSize: 12, fill: '#334155', fontWeight: 500 }}
                />
                <Tooltip
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${value ?? 0} Pengajuan`, 'Jumlah']}
                />
                <Bar
                  dataKey="jumlah"
                  radius={[0, 6, 6, 0]}
                  barSize={24}
                  onClick={handleBarClick}
                  className="cursor-pointer"
                >
                  {deviceChartData.map((entry, idx) => (
                    <Cell
                      key={`cell-${entry.name}`}
                      fill={
                        selectedDevice === 'Semua' || selectedDevice === entry.name
                          ? CHART_COLORS[idx % CHART_COLORS.length]
                          : '#cbd5e1'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="lg:col-span-5 bg-white rounded-xl p-6 border border-slate-200 flex flex-col">
        <div className="mb-3">
          <h2 className="text-base font-semibold text-slate-900">
            Klasifikasi Pola Masalah Utama
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pengelompokan gejala teknis berdasarkan deskripsi laporan
          </p>
        </div>

        <div className="h-72 w-full flex-1">
          {problemChartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-slate-400">
              Belum ada data klasifikasi masalah.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={problemChartData}
                  cx="50%"
                  cy="45%"
                  innerRadius={54}
                  outerRadius={84}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {problemChartData.map((entry, index) => (
                    <Cell
                      key={`pie-${entry.name}`}
                      fill={PROBLEM_COLORS[index % PROBLEM_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${value ?? 0} Kasus`, 'Total']}
                />
                <Legend
                  verticalAlign="bottom"
                  height={56}
                  iconType="circle"
                  wrapperStyle={{ fontSize: '11px', lineHeight: '16px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </section>
  );
}
