import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { AcademicRecord, DevelopmentGoal } from '../../types/index.ts';
import { useTheme } from '../../context/ThemeContext.tsx';

// Register ChartJS modules
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface AcademicTrendsChartProps {
  records: AcademicRecord[];
}

export const AcademicTrendsChart: React.FC<AcademicTrendsChartProps> = ({ records }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  if (!records || records.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-[var(--text-secondary)] bg-[var(--subtle-bg)] rounded-2xl border border-dashed border-[var(--border)]">
        No academic records available to calculate trends.
      </div>
    );
  }

  // Sort chronological
  const sortedRecords = [...records].sort(
    (a, b) => new Date(a.assessmentDate).getTime() - new Date(b.assessmentDate).getTime()
  );

  const labels = sortedRecords.map((r) => `${r.subject.slice(0, 14)} (${r.term})`);
  const percentages = sortedRecords.map((r) => r.percentage);

  const data = {
    labels,
    datasets: [
      {
        label: 'Assessment Score (%)',
        data: percentages,
        borderColor: isDark ? '#38BDF8' : '#0284C7',
        backgroundColor: isDark ? 'rgba(56, 189, 248, 0.25)' : 'rgba(56, 189, 248, 0.15)',
        pointBackgroundColor: isDark ? '#38BDF8' : '#0284C7',
        pointBorderColor: isDark ? '#0F223D' : '#FFFFFF',
        pointHoverRadius: 6,
        borderWidth: 2.5,
        fill: true,
        tension: 0.35,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: isDark ? '#0F223D' : '#0F172A',
        titleColor: '#FFFFFF',
        bodyColor: isDark ? '#BAE6FD' : '#BAE6FD',
        borderColor: isDark ? '#1E3A5F' : '#38BDF8',
        borderWidth: 1,
        callbacks: {
          label: (context: any) => `Score: ${context.raw}% (Verified Fact)`,
        },
      },
    },
    scales: {
      y: {
        min: 60,
        max: 100,
        grid: {
          color: isDark ? '#1E3A5F' : '#E0F2FE',
        },
        ticks: {
          callback: (value: any) => `${value}%`,
          color: isDark ? '#94A3B8' : '#475569',
          font: { family: 'Inter', size: 11 },
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          maxRotation: 45,
          minRotation: 20,
          color: isDark ? '#94A3B8' : '#475569',
          font: { family: 'Inter', size: 10 },
        },
      },
    },
  };

  return (
    <div className="h-64 w-full">
      <Line data={data} options={options as any} />
    </div>
  );
};

interface SubjectPerformanceChartProps {
  records: AcademicRecord[];
}

export const SubjectPerformanceChart: React.FC<SubjectPerformanceChartProps> = ({ records }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  if (!records || records.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-[var(--text-secondary)] bg-[var(--subtle-bg)] rounded-2xl border border-dashed border-[var(--border)]">
        No subject performance data available.
      </div>
    );
  }

  const subjectMap: Record<string, { total: number; count: number }> = {};
  records.forEach((r) => {
    if (!subjectMap[r.subject]) {
      subjectMap[r.subject] = { total: 0, count: 0 };
    }
    subjectMap[r.subject].total += r.percentage;
    subjectMap[r.subject].count += 1;
  });

  const labels = Object.keys(subjectMap);
  const scores = labels.map((subj) => Number((subjectMap[subj].total / subjectMap[subj].count).toFixed(1)));

  const data = {
    labels,
    datasets: [
      {
        label: 'Subject Average (%)',
        data: scores,
        backgroundColor: isDark
          ? ['#38BDF8', '#60A5FA', '#818CF8', '#A78BFA', '#34D399']
          : ['#0284C7', '#38BDF8', '#0EA5E9', '#60A5FA', '#818CF8'],
        borderRadius: 8,
        borderWidth: 0,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: isDark ? '#0F223D' : '#0F172A',
        titleColor: '#FFFFFF',
        bodyColor: '#BAE6FD',
        borderColor: isDark ? '#1E3A5F' : '#38BDF8',
        borderWidth: 1,
        callbacks: {
          label: (context: any) => `Average: ${context.raw}%`,
        },
      },
    },
    scales: {
      y: {
        min: 50,
        max: 100,
        grid: {
          color: isDark ? '#1E3A5F' : '#E0F2FE',
        },
        ticks: {
          callback: (value: any) => `${value}%`,
          color: isDark ? '#94A3B8' : '#475569',
          font: { family: 'Inter', size: 11 },
        },
      },
      x: {
        grid: { display: false },
        ticks: {
          color: isDark ? '#94A3B8' : '#475569',
          font: { family: 'Inter', size: 11 },
        },
      },
    },
  };

  return (
    <div className="h-64 w-full">
      <Bar data={data} options={options as any} />
    </div>
  );
};

interface GoalProgressChartProps {
  goals: DevelopmentGoal[];
}

export const GoalProgressChart: React.FC<GoalProgressChartProps> = ({ goals }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  if (!goals || goals.length === 0) {
    return (
      <div className="h-44 flex items-center justify-center text-xs text-[var(--text-secondary)]">
        No active goals tracked
      </div>
    );
  }

  const completed = goals.filter((g) => g.status === 'completed' || g.progressPercent === 100).length;
  const inProgress = goals.filter((g) => g.status === 'in_progress').length;
  const paused = goals.filter((g) => g.status === 'paused').length;

  const data = {
    labels: ['Completed', 'In Progress', 'Paused'],
    datasets: [
      {
        data: [completed, inProgress, paused],
        backgroundColor: isDark
          ? ['#22C55E', '#38BDF8', '#F59E0B']
          : ['#16A34A', '#0284C7', '#D97706'],
        borderWidth: 2,
        borderColor: isDark ? '#0E2038' : '#FFFFFF',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          boxWidth: 12,
          font: { family: 'Inter', size: 11 },
          color: isDark ? '#94A3B8' : '#475569',
        },
      },
    },
  };

  return (
    <div className="h-44 w-full">
      <Doughnut data={data} options={options} />
    </div>
  );
};
