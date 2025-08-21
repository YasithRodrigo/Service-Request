import React from 'react';
import {
  Box,
  Grid,
  Typography,
  Paper,
  useTheme,
  alpha,
  CircularProgress,
  Chip,
} from '@mui/material';
import {
  Assignment,
  CheckCircle,
  Schedule,
  Error,
  TrendingUp,
  TrendingDown,
  Insights,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useQuery } from 'react-query';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

import { serviceRequestAPI } from '../utils/api';

const StatCard = ({ title, value, icon: Icon, color, trend, trendValue, isLoading }) => {
  const theme = useTheme();
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.1 }}
    >
      <Paper
        sx={{
          p: 3,
          borderRadius: 3,
          background: `linear-gradient(135deg, ${alpha(color, 0.1)}, ${alpha(color, 0.05)})`,
          border: `1px solid ${alpha(color, 0.2)}`,
          height: '160px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden',
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: `0 8px 25px ${alpha(color, 0.15)}`,
          },
        }}
      >
        {/* Background Icon */}
        <Box
          sx={{
            position: 'absolute',
            top: -10,
            right: -10,
            opacity: 0.1,
            transform: 'rotate(15deg)',
          }}
        >
          <Icon sx={{ fontSize: 80, color: color }} />
        </Box>

        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Box
            sx={{
              p: 1,
              borderRadius: 2,
              backgroundColor: alpha(color, 0.15),
              mr: 2,
            }}
          >
            <Icon sx={{ fontSize: 24, color: color }} />
          </Box>
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 600,
              color: 'text.secondary',
              flex: 1,
            }}
          >
            {title}
          </Typography>
        </Box>

        {/* Value */}
        <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          {isLoading ? (
            <CircularProgress size={32} sx={{ color: color }} />
          ) : (
            <Typography
              variant="h3"
              sx={{
                fontWeight: 700,
                color: color,
                lineHeight: 1,
              }}
            >
              {value || 0}
            </Typography>
          )}

          {/* Trend Indicator */}
          {trend && trendValue && (
            <Chip
              icon={trend === 'up' ? <TrendingUp /> : <TrendingDown />}
              label={`${trendValue}%`}
              size="small"
              sx={{
                backgroundColor: trend === 'up' ? alpha(theme.palette.success.main, 0.1) : alpha(theme.palette.error.main, 0.1),
                color: trend === 'up' ? theme.palette.success.main : theme.palette.error.main,
                fontWeight: 600,
              }}
            />
          )}
        </Box>
      </Paper>
    </motion.div>
  );
};

const DashboardPage = () => {
  const theme = useTheme();

  // Fetch statistics
  const {
    data: statsData,
    isLoading: statsLoading,
    error: statsError,
  } = useQuery('service-request-stats', serviceRequestAPI.getStats, {
    refetchInterval: 30000, // Refetch every 30 seconds
    onError: (error) => {
      console.error('Stats API Error:', error);
    },
  });

  // Fetch recent requests for charts
  const {
    data: requestsData,
    isLoading: requestsLoading,
  } = useQuery(
    'recent-requests',
    () => serviceRequestAPI.getAll({ limit: 50, sortBy: 'createdAt', sortOrder: 'desc' }),
    {
      refetchInterval: 60000, // Refetch every minute
    }
  );

  // Extract stats from API response - server returns { success: true, data: formattedStats }
  // But React Query wraps it in axios response format: { data: { success: true, data: formattedStats } }
  const stats = statsData?.data?.data || { 
    total: 0, 
    open: 0, 
    'in-progress': 0, 
    closed: 0 
  };
  
  const requests = requestsData?.data?.data?.requests || [];

  // Prepare chart data
  const statusData = [
    { name: 'Open', value: stats.open, color: theme.palette.error.main },
    { name: 'In Progress', value: stats['in-progress'], color: theme.palette.warning.main },
    { name: 'Closed', value: stats.closed, color: theme.palette.success.main },
  ];

  // Calculate resolution rate
  const resolutionRate = stats.total > 0 ? ((stats.closed / stats.total) * 100).toFixed(1) : 0;

  // Recent activity data for line chart - group by date
  const activityData = (() => {
    // Group requests by date
    const groupedByDate = requests.reduce((acc, req) => {
      const date = new Date(req.createdAt).toLocaleDateString();
      if (!acc[date]) {
        acc[date] = {
          date: date,
          datetime: new Date(req.createdAt),
          requests: 0,
          resolved: 0
        };
      }
      acc[date].requests += 1;
      if (req.status === 'closed') {
        acc[date].resolved += 1;
      }
      return acc;
    }, {});

    // Convert to array and sort by date
    return Object.values(groupedByDate)
      .sort((a, b) => a.datetime - b.datetime)
      .slice(-7) // Show last 7 days
      .map(item => ({
        name: item.date,
        fullDate: item.datetime.toLocaleDateString(),
        time: item.datetime.toLocaleTimeString(),
        datetime: item.datetime.toLocaleString(),
        requests: item.requests,
        resolved: item.resolved,
      }));
  })();

  return (
    <Box>
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ mb: 4 }}>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: theme.palette.primary.main,
              mb: 1,
            }}
          >
            Dashboard Overview
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 500 }}>
            Welcome to the Service Request Management System
          </Typography>
        </Box>
      </motion.div>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Requests"
            value={stats.total}
            icon={Assignment}
            color={theme.palette.primary.main}
            isLoading={statsLoading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Open"
            value={stats.open}
            icon={Error}
            color={theme.palette.error.main}
            isLoading={statsLoading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="In Progress"
            value={stats['in-progress']}
            icon={Schedule}
            color={theme.palette.warning.main}
            isLoading={statsLoading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Closed"
            value={stats.closed}
            icon={CheckCircle}
            color={theme.palette.success.main}
            isLoading={statsLoading}
          />
        </Grid>
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={3}>
        {/* Status Distribution */}
        <Grid item xs={12} md={6}>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Paper
              sx={{
                p: 3,
                borderRadius: 3,
                height: '400px',
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 600,
                  mb: 3,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <Insights sx={{ mr: 1, color: theme.palette.primary.main }} />
                Request Status Distribution
              </Typography>

              {statsLoading ? (
                <Box
                  display="flex"
                  justifyContent="center"
                  alignItems="center"
                  height="300px"
                >
                  <CircularProgress />
                </Box>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </Paper>
          </motion.div>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12} md={6}>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <Paper
              sx={{
                p: 3,
                borderRadius: 3,
                height: '400px',
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 600,
                  mb: 3,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <TrendingUp sx={{ mr: 1, color: theme.palette.success.main }} />
                Recent Activity Trend
              </Typography>

              {requestsLoading ? (
                <Box
                  display="flex"
                  justifyContent="center"
                  alignItems="center"
                  height="300px"
                >
                  <CircularProgress />
                </Box>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={activityData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fontSize: 12 }}
                      angle={-45}
                      textAnchor="end"
                      height={60}
                    />
                    <YAxis />
                    <Tooltip 
                      formatter={(value, name) => [value, name === 'requests' ? 'Total Requests' : 'Resolved']}
                      labelFormatter={(label, payload) => {
                        if (payload && payload[0]) {
                          return `Date: ${payload[0].payload.datetime}`;
                        }
                        return label;
                      }}
                      contentStyle={{
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        border: '1px solid #ccc',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="requests"
                      stroke={theme.palette.primary.main}
                      strokeWidth={3}
                      dot={{ fill: theme.palette.primary.main, strokeWidth: 2, r: 6 }}
                      name="Total Requests"
                    />
                    <Line
                      type="monotone"
                      dataKey="resolved"
                      stroke={theme.palette.success.main}
                      strokeWidth={2}
                      dot={{ fill: theme.palette.success.main, strokeWidth: 2, r: 4 }}
                      name="Resolved Requests"
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </Paper>
          </motion.div>
        </Grid>

        {/* Key Metrics */}
        <Grid item xs={12}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <Paper
              sx={{
                p: 3,
                borderRadius: 3,
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 600,
                  mb: 3,
                }}
              >
                Key Performance Indicators
              </Typography>

              <Grid container spacing={3}>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography
                      variant="h3"
                      sx={{
                        fontWeight: 700,
                        color: theme.palette.success.main,
                        mb: 1,
                      }}
                    >
                      {resolutionRate}%
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Resolution Rate
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography
                      variant="h3"
                      sx={{
                        fontWeight: 700,
                        color: theme.palette.primary.main,
                        mb: 1,
                      }}
                    >
                      {stats.avgDaysOpen || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Avg Days Open
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography
                      variant="h3"
                      sx={{
                        fontWeight: 700,
                        color: theme.palette.warning.main,
                        mb: 1,
                      }}
                    >
                      {stats.open + stats['in-progress']}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Active Requests
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Paper>
          </motion.div>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DashboardPage;