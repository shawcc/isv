import React, { useState } from 'react';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area,
  PieChart, Cell, Pie
} from 'recharts';
import { 
  Search, Calendar, Download, User, Cpu, Activity, CreditCard, LayoutDashboard, 
  Settings, MoreHorizontal, Info, Clock, CheckCircle2, Filter
} from 'lucide-react';

/**
 * ISV 客户 AI 消耗明细报表 (2026 版)
 * 计费逻辑：1 点 = 0.05 元
 * 包含：三曲线走势、额度分布、审计日志
 */

const POINT_PRICE = 0.05;

// --- 模拟数据 ---
const MOCK_STATS = [
  { label: '总消耗点数', value: '128,450', change: '+15.2%', trend: 'up', unit: '点' },
  { label: '预计结算金额', value: '¥6,422.50', change: '+15.2%', trend: 'up', unit: '' },
  { label: '免费额度已用', value: '45,000', change: '剩余 5,000', trend: 'neutral', unit: '点' },
  { label: '付费额度已用', value: '83,450', change: '占比 65%', trend: 'up', unit: '点' },
];

const TREND_DATA_2026 = [
  { date: '02-01', total: 4200, paid: 2800, free: 1400 },
  { date: '02-02', total: 3800, paid: 2000, free: 1800 },
  { date: '02-03', total: 5100, paid: 3500, free: 1600 },
  { date: '02-04', total: 4600, paid: 3100, free: 1500 },
  { date: '02-05', total: 6200, paid: 4800, free: 1400 },
  { date: '02-06', total: 5800, paid: 4000, free: 1800 },
  { date: '02-07', total: 7100, paid: 5600, free: 1500 },
];

const LOG_DATA = [
  { id: '1', time: '2026-02-09 14:20:01', customer: '客户 1', feature: '功能 1 (3点)', points: 3, type: '付费额度', cost: 0.15, remark: '周杰伦: 批量发票识别-001' },
  { id: '2', time: '2026-02-09 14:18:45', customer: '客户 2', feature: '功能 2 (10点)', points: 10, type: '免费额度', cost: 0.50, remark: '蔡依林: 年度合同合规性审查' },
  { id: '3', time: '2026-02-09 14:15:22', customer: '客户 1', feature: '功能 2 (10点)', points: 10, type: '付费额度', cost: 0.50, remark: '陈奕迅: 高管差旅费核算' },
  { id: '4', time: '2026-02-09 14:10:10', customer: '客户 2', feature: '功能 1 (3点)', points: 3, type: '付费额度', cost: 0.15, remark: '邓紫棋: 日常单据扫描' },
  { id: '5', time: '2026-02-09 14:05:55', customer: '客户 1', feature: '功能 1 (3点)', points: 3, type: '免费额度', cost: 0.15, remark: '李荣浩: 接口连通性测试' },
];

const QUOTA_DISTRIBUTION = [
  { name: '免费额度', value: 45000, color: '#94a3b8' },
  { name: '付费额度', value: 83450, color: '#6366f1' },
];

const StatCard = ({ label, value, change, trend, unit }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm transition-all hover:shadow-md">
    <div className="flex justify-between items-start">
      <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">{label}</p>
      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${trend === 'up' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-500'}`}>
        {change}
      </span>
    </div>
    <div className="flex items-baseline space-x-1 mt-4">
      <h3 className="text-3xl font-black text-slate-900 tracking-tight">{value}</h3>
      <span className="text-xs text-slate-400 font-bold ml-1">{unit}</span>
    </div>
  </div>
);

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="min-h-screen bg-[#f8fafc] flex font-sans text-slate-900 selection:bg-indigo-100">
      {/* 侧边栏 */}
      <div className="w-72 bg-white border-r border-slate-200 hidden lg:flex flex-col">
        <div className="p-8">
          <div className="flex items-center space-x-3 text-indigo-600">
            <div className="bg-indigo-600 p-2 rounded-xl text-white">
              <Cpu className="w-6 h-6" />
            </div>
            <span className="font-black text-xl tracking-tighter text-slate-900 italic uppercase">AI-ISV Admin</span>
          </div>
        </div>
        <nav className="flex-1 px-6 space-y-2">
          {[
            { id: 'usage', label: '消耗明细', icon: Activity, active: true },
            { id: 'billing', label: '财务账单', icon: CreditCard },
            { id: 'customers', label: '客户管理', icon: User },
            { id: 'settings', label: '定价策略', icon: Settings },
          ].map((item) => (
            <button
              key={item.id}
              className={`w-full flex items-center space-x-4 px-4 py-3.5 rounded-2xl text-sm font-bold transition-all ${
                item.active ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-200' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <item.icon className={`w-5 h-5 ${item.active ? 'text-white' : 'text-slate-300'}`} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="p-8">
          <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-16 h-16 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-all"></div>
            <div className="flex items-center space-x-2 opacity-50 text-[10px] font-black uppercase tracking-widest">
              <Info className="w-3 h-3" />
              <span>结算标准</span>
            </div>
            <p className="text-lg font-black mt-2">1 点 = ¥0.05</p>
            <p className="text-[10px] text-white/40 mt-1 uppercase">ISV-Standard-Plan</p>
          </div>
        </div>
      </div>

      {/* 主内容区 */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* 页眉 */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-10 shrink-0 z-20 sticky top-0">
          <h2 className="text-xl font-black text-slate-800">2026 年度点数消耗概览</h2>
          <div className="flex items-center space-x-8">
            <div className="relative group">
              <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
              <input 
                type="text" 
                placeholder="搜索备注或操作人..." 
                className="pl-12 pr-6 py-2.5 bg-slate-100 border-none rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-80 transition-all font-medium"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center space-x-3 bg-slate-50 px-4 py-2 rounded-2xl border border-slate-100">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-xs shadow-lg shadow-indigo-100">
                IS
              </div>
              <span className="text-sm font-bold text-slate-700">管理后台</span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-10 space-y-10">
          {/* 筛选器 */}
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="px-5 py-3 flex items-center space-x-3 border-r border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors">
                   <Calendar className="w-4 h-4 text-indigo-500" />
                   <span className="text-sm font-bold text-slate-700">2026-02-01</span>
                </div>
                <div className="px-3 text-slate-300 text-xs font-black">TO</div>
                <div className="px-5 py-3 flex items-center space-x-3 hover:bg-slate-50 cursor-pointer transition-colors">
                   <span className="text-sm font-bold text-slate-700">2026-02-28</span>
                </div>
              </div>
              
              <select className="px-6 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none hover:border-indigo-300 shadow-sm transition-all cursor-pointer">
                <option>全部活跃客户</option>
                <option>客户 1</option>
                <option>客户 2</option>
              </select>

              <select className="px-6 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none hover:border-indigo-300 shadow-sm transition-all cursor-pointer">
                <option>所有功能定价</option>
                <option>功能 1 (3点)</option>
                <option>功能 2 (10点)</option>
              </select>
            </div>

            <button className="flex items-center space-x-3 px-8 py-3 bg-slate-900 text-white rounded-2xl text-sm font-black hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 group">
              <Download className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
              <span>导出消耗明细 (CSV)</span>
            </button>
          </div>

          {/* 核心指标 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {MOCK_STATS.map((stat, idx) => (
              <StatCard key={idx} {...stat} />
            ))}
          </div>

          {/* 图表看板 */}
          <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-10 py-8 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="font-black text-slate-800 flex items-center text-lg tracking-tight">
                  <Activity className="w-6 h-6 mr-3 text-indigo-500" />
                  消耗趋势分析 (2026-02)
                </h3>
              </div>
              <div className="flex items-center space-x-4 bg-slate-50 p-2 rounded-2xl border border-slate-100">
                 <div className="flex items-center text-[10px] font-black text-slate-500 px-3 py-1.5 rounded-xl bg-white shadow-sm">
                    <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 mr-2"></div>
                    总消耗
                 </div>
                 <div className="flex items-center text-[10px] font-black text-slate-500 px-3 py-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-400 mr-2"></div>
                    付费
                 </div>
                 <div className="flex items-center text-[10px] font-black text-slate-500 px-3 py-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-slate-300 mr-2"></div>
                    免费
                 </div>
              </div>
            </div>
            <div className="p-10 flex flex-col lg:flex-row gap-16">
              <div className="flex-[2.5]">
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={TREND_DATA_2026}>
                      <defs>
                        <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="date" tick={{fontSize: 11, fill: '#94a3b8', fontWeight: 700}} tickLine={false} axisLine={false} dy={15} />
                      <YAxis tick={{fontSize: 11, fill: '#94a3b8', fontWeight: 700}} tickLine={false} axisLine={false} dx={-15} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.2)', fontWeight: 800, padding: '16px' }}
                      />
                      <Area type="monotone" dataKey="total" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorTotal)" name="总消耗" />
                      <Area type="monotone" dataKey="paid" stroke="#60a5fa" strokeWidth={2} fill="transparent" strokeDasharray="8 8" name="付费点数" />
                      <Area type="monotone" dataKey="free" stroke="#cbd5e1" strokeWidth={2} fill="transparent" name="免费点数" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="flex-1 border-l border-slate-100 lg:pl-16 flex flex-col justify-center">
                <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-8 text-center">核销构成占比</p>
                <div className="h-56 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={QUOTA_DISTRIBUTION}
                        innerRadius={70}
                        outerRadius={95}
                        paddingAngle={12}
                        dataKey="value"
                      >
                        {QUOTA_DISTRIBUTION.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[10px] text-slate-400 font-black tracking-widest">TOTAL</span>
                    <span className="text-3xl font-black text-slate-900 tracking-tighter">12.8W</span>
                  </div>
                </div>
                <div className="mt-10 space-y-3">
                  {QUOTA_DISTRIBUTION.map((item, i) => (
                    <div key={i} className="flex justify-between items-center bg-slate-50/80 px-5 py-3.5 rounded-2xl border border-slate-100 transition-all hover:bg-white hover:shadow-sm">
                      <div className="flex items-center text-xs font-black text-slate-600">
                        <div className="w-3 h-3 rounded-full mr-3 shadow-inner" style={{backgroundColor: item.color}}></div>
                        {item.name}
                      </div>
                      <span className="font-mono text-sm font-black text-slate-900">{((item.value / 128450) * 100).toFixed(0)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 日志表格 */}
          <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden transition-all hover:shadow-lg">
            <div className="px-10 py-8 border-b border-slate-100 flex justify-between items-center bg-white sticky left-0">
              <div className="flex items-center space-x-4">
                <h3 className="font-black text-slate-800 text-lg tracking-tight">消耗明细日志</h3>
                <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-black rounded-lg uppercase tracking-widest border border-indigo-100">Live Audit</span>
              </div>
              <div className="flex items-center space-x-2 text-emerald-600 bg-emerald-50 px-4 py-2 rounded-2xl border border-emerald-100">
                <CheckCircle2 className="w-4 h-4" />
                <span className="text-xs font-black uppercase tracking-widest">Billing Synced</span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[1000px]">
                <thead className="bg-slate-50/50 border-b border-slate-200">
                  <tr>
                    <th className="pl-10 pr-4 py-6 font-black text-slate-400 uppercase tracking-widest text-[10px] w-56">调用时间 (Time)</th>
                    <th className="px-4 py-6 font-black text-slate-400 uppercase tracking-widest text-[10px]">客户名称</th>
                    <th className="px-4 py-6 font-black text-slate-400 uppercase tracking-widest text-[10px]">功能模块</th>
                    <th className="px-4 py-6 font-black text-slate-400 uppercase tracking-widest text-[10px]">消耗点数</th>
                    <th className="px-4 py-6 font-black text-slate-400 uppercase tracking-widest text-[10px]">额度类型</th>
                    <th className="px-4 py-6 font-black text-slate-400 uppercase tracking-widest text-[10px]">金额</th>
                    <th className="px-4 py-6 font-black text-slate-400 uppercase tracking-widest text-[10px]">备注 (含操作人)</th>
                    <th className="px-10 py-6 font-black text-slate-400 uppercase tracking-widest text-[10px]">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {LOG_DATA.map((log) => (
                    <tr key={log.id} className="hover:bg-indigo-50/30 transition-all group cursor-default">
                      <td className="pl-10 pr-4 py-6">
                        <div className="flex items-center text-slate-500 font-mono text-[11px] font-bold">
                          <Clock className="w-4 h-4 mr-3 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                          {log.time}
                        </div>
                      </td>
                      <td className="px-4 py-6 text-sm">
                        <span className="font-black text-slate-900">{log.customer}</span>
                      </td>
                      <td className="px-4 py-6">
                        <div className="flex items-center px-3 py-1.5 bg-slate-100 rounded-xl text-slate-600 text-[11px] font-bold w-fit border border-slate-200 group-hover:bg-white transition-colors">
                          {log.feature}
                        </div>
                      </td>
                      <td className="px-4 py-6">
                        <span className={`font-mono font-black text-sm ${log.points >= 10 ? 'text-indigo-600' : 'text-slate-700'}`}>
                          {log.points} <span className="text-[10px]">点</span>
                        </span>
                      </td>
                      <td className="px-4 py-6">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tight shadow-sm border ${
                          log.type === '免费额度' ? 'bg-slate-50 text-slate-400 border-slate-200' : 'bg-indigo-600 text-white border-indigo-500'
                        }`}>
                          {log.type}
                        </span>
                      </td>
                      <td className="px-4 py-6 font-mono font-black text-slate-900 text-sm">
                        ¥{log.cost.toFixed(2)}
                      </td>
                      <td className="px-4 py-6">
                        <div className="group/remark relative">
                          <p className="text-slate-500 text-xs font-bold max-w-[220px] truncate group-hover:text-slate-900 transition-colors underline underline-offset-4 decoration-slate-200">
                            {log.remark}
                          </p>
                          <div className="absolute hidden group-hover/remark:block bg-slate-900 text-white p-3 rounded-2xl text-[11px] -top-12 left-0 z-30 whitespace-nowrap shadow-2xl font-bold border border-white/10 animate-in fade-in zoom-in duration-200">
                             {log.remark}
                          </div>
                        </div>
                      </td>
                      <td className="px-10 py-6 text-right">
                        <button className="p-2 rounded-xl text-slate-300 hover:bg-white hover:text-indigo-600 hover:shadow-xl border border-transparent transition-all">
                          <MoreHorizontal className="w-6 h-6" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* 翻页器 */}
            <div className="px-10 py-6 border-t border-slate-100 flex items-center justify-between text-[11px] font-black text-slate-400 bg-slate-50/50">
              <div className="flex items-center space-x-6">
                <p className="uppercase tracking-widest">Page 01 of 248</p>
                <div className="hidden sm:block px-3 py-1 bg-white rounded-lg border border-slate-200">
                  Total Records: 1,240
                </div>
              </div>
              <div className="flex items-center space-x-3">
                 <button className="px-6 py-2.5 hover:bg-white hover:shadow-md border border-transparent hover:border-slate-200 rounded-2xl transition-all uppercase tracking-widest hover:text-slate-900">Prev</button>
                 <span className="px-5 py-2.5 bg-indigo-600 text-white border border-indigo-600 rounded-2xl shadow-xl shadow-indigo-100">1</span>
                 <button className="px-6 py-2.5 hover:bg-white hover:shadow-md border border-transparent hover:border-slate-200 rounded-2xl transition-all uppercase tracking-widest hover:text-slate-900">Next</button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}