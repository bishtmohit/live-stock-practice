import React from 'react';
import { useAppContext } from '../context/AppContext';
import { 
  BarChart3, TrendingUp, DollarSign, Package, 
  AlertCircle, ArrowUpRight, ArrowDownRight, Clock,
  Zap, Search, RotateCcw
} from 'lucide-react';
import './PharmacyAnalytics.css';

export default function PharmacyAnalytics() {
  const { inventory, currentPharmacyId, reservations, pharmacies, analyticsData } = useAppContext();
  const pharmacy = pharmacies.find(p => p.id === currentPharmacyId);
  const pharmacyInventory = inventory.filter(i => i.pharmacyId === currentPharmacyId);
  
  const stats = [
    { title: 'Monthly Revenue', value: '$12,450', change: '+12.5%', trend: 'up', icon: <DollarSign /> },
    { title: 'Inventory Health', value: '94%', change: '+2.1%', trend: 'up', icon: <Package /> },
    { title: 'Fulfillment Rate', value: '98.2%', change: '+0.5%', trend: 'up', icon: <Zap /> },
    { title: 'Stockout Events', value: analyticsData.stockouts.filter(s => s.pharmacyId === currentPharmacyId).length, change: '-12%', trend: 'down', icon: <AlertCircle /> },
  ];

  return (
    <div className="analytics-page animate-slide-up">
      <div className="page-header">
        <h1>Advanced Analytics</h1>
        <p className="subtitle">Real-time market insights and performance metrics for {pharmacy?.name}</p>
      </div>

      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div key={index} className="stat-card glass">
            <div className="stat-header">
              <div className="stat-icon">{stat.icon}</div>
              <span className={`stat-trend ${stat.trend}`}>
                {stat.trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {stat.change}
              </span>
            </div>
            <div className="stat-body">
              <h3>{stat.value}</h3>
              <p>{stat.title}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="analytics-layout">
        <div className="main-charts">
          <div className="chart-card glass main-chart">
            <div className="chart-header">
              <h3>Revenue Growth</h3>
              <div className="chart-actions">
                <button className="chart-tab active">1W</button>
                <button className="chart-tab">1M</button>
                <button className="chart-tab">1Y</button>
              </div>
            </div>
            <div className="mock-chart-large">
               {[35, 45, 30, 60, 55, 80, 75, 90, 85, 100, 95, 110].map((h, i) => (
                <div key={i} className="bar-group">
                  <div className="bar-main" style={{ height: `${h}%` }}></div>
                  <div className="bar-sub" style={{ height: `${h * 0.6}%` }}></div>
                </div>
               ))}
            </div>
          </div>

          <div className="analytics-grid-secondary">
             <div className="card glass">
                <div className="card-header">
                   <Zap size={18} className="text-accent" />
                   <h3>Fast Moving Products</h3>
                </div>
                <div className="analytics-list">
                   {analyticsData.fastMoving.map((item, i) => (
                     <div key={i} className="list-item">
                        <div className="item-info">
                           <span className="item-name">{item.name}</span>
                           <span className="item-meta">{item.sales} units sold</span>
                        </div>
                        <span className="item-growth">{item.growth}</span>
                     </div>
                   ))}
                </div>
             </div>

             <div className="card glass">
                <div className="card-header">
                   <Search size={18} className="text-accent" />
                   <h3>Search Demand Patterns</h3>
                </div>
                <div className="analytics-list">
                   {analyticsData.searchDemand.map((item, i) => (
                     <div key={i} className="list-item">
                        <div className="item-info">
                           <span className="item-name">{item.term}</span>
                           <span className="item-meta">{item.count} searches</span>
                        </div>
                        <span className={`trend-tag ${item.trend}`}>{item.trend}</span>
                     </div>
                   ))}
                </div>
             </div>
          </div>
        </div>

        <div className="side-analytics">
           <div className="card glass">
              <div className="card-header">
                 <RotateCcw size={18} className="text-accent" />
                 <h3>Recent Stockouts</h3>
              </div>
              <div className="stockout-list">
                 {analyticsData.stockouts.filter(s => s.pharmacyId === currentPharmacyId).map((s, i) => (
                    <div key={i} className="stockout-item">
                       <AlertCircle size={16} className="text-danger" />
                       <div className="stockout-info">
                          <p>Medicine ID: {s.medicineId}</p>
                          <span>{s.frequency} times this month</span>
                       </div>
                    </div>
                 ))}
                 {analyticsData.stockouts.filter(s => s.pharmacyId === currentPharmacyId).length === 0 && (
                   <p className="empty-msg">No recent stockouts recorded.</p>
                 )}
              </div>
           </div>

           <div className="card glass reservation-funnel">
              <h3>Reservation Funnel</h3>
              <div className="funnel-container">
                 <div className="funnel-stage stage-1"><span>Search (100%)</span></div>
                 <div className="funnel-stage stage-2"><span>View (45%)</span></div>
                 <div className="funnel-stage stage-3"><span>Reserve (12%)</span></div>
                 <div className="funnel-stage stage-4"><span>Fulfill (11%)</span></div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
