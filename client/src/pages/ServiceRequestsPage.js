import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  MenuItem,
  IconButton,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  useTheme,
  alpha,
  InputAdornment,
  Grid,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Add,
  Search,
  FilterList,
  Edit,
  Delete,
  Visibility,
  GetApp,
  Refresh,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-toastify';
import dayjs from 'dayjs';

import { serviceRequestAPI } from '../utils/api';

const StatusChip = ({ status }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'open':
        return 'error';
      case 'in-progress':
        return 'warning';
      case 'closed':
        return 'success';
      default:
        return 'default';
    }
  };

  return (
    <Chip
      label={status.replace('-', ' ').toUpperCase()}
      color={getStatusColor(status)}
      size="small"
      variant="filled"
      sx={{ fontWeight: 600, minWidth: 90 }}
    />
  );
};

const ServiceRequestsPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // State for filters and pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, request: null });
  const [viewDialog, setViewDialog] = useState({ open: false, request: null });

  // Query parameters
  const queryParams = useMemo(() => ({
    page: page + 1,
    limit: rowsPerPage,
    serviceNumber: searchTerm,
    status: statusFilter || undefined,
  }), [page, rowsPerPage, searchTerm, statusFilter]);

  // Fetch requests
  const {
    data: requestsData,
    isLoading,
    error,
    refetch,
  } = useQuery(
    ['service-requests', queryParams],
    () => serviceRequestAPI.getAll(queryParams),
    {
      keepPreviousData: true,
      refetchOnWindowFocus: false,
    }
  );

  // Delete mutation
  const deleteMutation = useMutation(serviceRequestAPI.delete, {
    onSuccess: () => {
      queryClient.invalidateQueries(['service-requests']);
      queryClient.invalidateQueries(['service-request-stats']);
      toast.success('Service request deleted successfully');
      setDeleteDialog({ open: false, request: null });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete service request');
    },
  });

  const requests = requestsData?.data?.data?.requests || [];
  const pagination = requestsData?.data?.data?.pagination || {};

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleDelete = (request) => {
    setDeleteDialog({ open: true, request });
  };

  const confirmDelete = () => {
    if (deleteDialog.request) {
      deleteMutation.mutate(deleteDialog.request._id);
    }
  };

  const handleView = (request) => {
    setViewDialog({ open: true, request });
  };

  const handleExport = async () => {
    try {
      const response = await serviceRequestAPI.exportCSV({
        serviceNumber: searchTerm,
        status: statusFilter || undefined,
      });
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `service_requests_${dayjs().format('YYYY-MM-DD')}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      toast.success('Data exported successfully');
    } catch (error) {
      toast.error('Failed to export data');
    }
  };

  return (
    <Box>
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 700,
                color: theme.palette.primary.main,
                mb: 1,
              }}
            >
              Service Requests
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Manage and track all service requests
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => navigate('/requests/new')}
            sx={{
              borderRadius: 2,
              px: 3,
              py: 1.5,
            }}
          >
            New Request
          </Button>
        </Box>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <Paper sx={{ p: 3, mb: 3, borderRadius: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                placeholder="Search by Service Request Number..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(0);
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                select
                fullWidth
                label="Status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(0);
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                }}
              >
                <MenuItem value="">All Status</MenuItem>
                <MenuItem value="open">Open</MenuItem>
                <MenuItem value="in-progress">In Progress</MenuItem>
                <MenuItem value="closed">Closed</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={12} md={5}>
              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                <Tooltip title="Refresh">
                  <IconButton onClick={() => refetch()} disabled={isLoading}>
                    <Refresh />
                  </IconButton>
                </Tooltip>
                <Button
                  variant="outlined"
                  startIcon={<GetApp />}
                  onClick={handleExport}
                  sx={{ borderRadius: 2 }}
                >
                  Export
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Paper>
      </motion.div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
          {error && (
            <Alert severity="error" sx={{ m: 2 }}>
              {error.response?.data?.message || 'Failed to load service requests'}
            </Alert>
          )}

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: alpha(theme.palette.primary.main, 0.05) }}>
                  <TableCell sx={{ fontWeight: 600 }}>SR Number</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Node</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Open Date</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Closed Date</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                      <CircularProgress />
                    </TableCell>
                  </TableRow>
                ) : requests.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                      <Typography color="text.secondary">
                        No service requests found
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  <AnimatePresence>
                    {requests.map((request, index) => (
                      <motion.tr
                        key={request._id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                        component={TableRow}
                        hover
                        sx={{ cursor: 'pointer' }}
                        onClick={() => handleView(request)}
                      >
                        <TableCell sx={{ fontWeight: 500, color: theme.palette.primary.main }}>
                          {request.serviceNumber}
                        </TableCell>
                        <TableCell>{request.node || '-'}</TableCell>
                        <TableCell>
                          <StatusChip status={request.status} />
                        </TableCell>
                        <TableCell>
                          {dayjs(request.openDate).format('MMM DD, YYYY')}
                        </TableCell>
                        <TableCell>
                          {request.closedDate
                            ? dayjs(request.closedDate).format('MMM DD, YYYY')
                            : '-'}
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', gap: 0.5 }}>
                            <Tooltip title="View">
                              <IconButton
                                size="small"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleView(request);
                                }}
                              >
                                <Visibility fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Edit">
                              <IconButton
                                size="small"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/requests/edit/${request._id}`);
                                }}
                              >
                                <Edit fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton
                                size="small"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(request);
                                }}
                                sx={{ color: theme.palette.error.main }}
                              >
                                <Delete fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={pagination.totalCount || 0}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            sx={{
              borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            }}
          />
        </Paper>
      </motion.div>

      {/* Delete Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, request: null })}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete service request "{deleteDialog.request?.serviceNumber}"?
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setDeleteDialog({ open: false, request: null })}
            disabled={deleteMutation.isLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={confirmDelete}
            color="error"
            variant="contained"
            disabled={deleteMutation.isLoading}
          >
            {deleteMutation.isLoading ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Dialog */}
      <Dialog
        open={viewDialog.open}
        onClose={() => setViewDialog({ open: false, request: null })}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Service Request Details</DialogTitle>
        <DialogContent>
          {viewDialog.request && (
            <Grid container spacing={2} sx={{ pt: 1 }}>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">SR Number</Typography>
                <Typography variant="body1" sx={{ fontWeight: 600, mb: 2 }}>
                  {viewDialog.request.serviceNumber}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">Status</Typography>
                <Box sx={{ mb: 2 }}>
                  <StatusChip status={viewDialog.request.status} />
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">Node</Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  {viewDialog.request.node || '-'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">Issue</Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  {viewDialog.request.issue || '-'}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">Description</Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  {viewDialog.request.description || '-'}
                </Typography>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialog({ open: false, request: null })}>
            Close
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              setViewDialog({ open: false, request: null });
              navigate(`/requests/edit/${viewDialog.request._id}`);
            }}
          >
            Edit
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ServiceRequestsPage;