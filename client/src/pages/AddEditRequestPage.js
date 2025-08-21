import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  MenuItem,
  useTheme,
  CircularProgress,
} from '@mui/material';
import { motion } from 'framer-motion';
import { useForm, Controller } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-toastify';
import dayjs from 'dayjs';

import { serviceRequestAPI } from '../utils/api';

const AddEditRequestPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const isEdit = Boolean(id);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    defaultValues: {
      serviceNumber: '',
      node: '',
      issue: '',
      remark: '',
      openDate: dayjs().format('YYYY-MM-DDTHH:mm'),
      closedDate: '',
      responsePersonMobitel: '',
      responsePersonHuawei: '',
      status: 'open',
      description: '',
      workAroundRectification: '',
    },
  });

  const openDate = watch('openDate');
  const status = watch('status');

  // Fetch request if editing
  const { isLoading: loadingRequest } = useQuery(
    ['service-request', id],
    () => serviceRequestAPI.getById(id),
    {
      enabled: isEdit,
      onSuccess: (data) => {
        const request = data.data.data.request;
        reset({
          ...request,
          openDate: request.openDate ? dayjs(request.openDate).format('YYYY-MM-DDTHH:mm') : '',
          closedDate: request.closedDate ? dayjs(request.closedDate).format('YYYY-MM-DDTHH:mm') : '',
        });
      },
    }
  );

  // Create/Update mutation
  const mutation = useMutation(
    (data) => isEdit ? serviceRequestAPI.update(id, data) : serviceRequestAPI.create(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['service-requests']);
        queryClient.invalidateQueries(['service-request-stats']);
        toast.success(`Service request ${isEdit ? 'updated' : 'created'} successfully!`);
        navigate('/requests');
      },
      onError: (error) => {
        console.error('Mutation error:', error);
        
        // Handle validation errors from server
        if (error.response?.status === 400 && error.response?.data?.errors) {
          const serverErrors = error.response.data.errors;
          let errorMessage = 'Validation failed:\n';
          serverErrors.forEach(err => {
            errorMessage += `• ${err.msg}\n`;
          });
          toast.error(errorMessage);
        } else if (error.response?.status === 409) {
          toast.error('Service request number already exists. Please use a different number.');
        } else {
          toast.error(error.response?.data?.message || `Failed to ${isEdit ? 'update' : 'create'} service request`);
        }
      },
    }
  );

  const onSubmit = (data) => {
    const formattedData = {
      ...data,
      openDate: data.openDate ? new Date(data.openDate).toISOString() : undefined,
      closedDate: data.closedDate ? new Date(data.closedDate).toISOString() : undefined,
    };
    mutation.mutate(formattedData);
  };

  if (loadingRequest) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ mb: 3 }}>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: theme.palette.primary.main,
              mb: 1,
            }}
          >
            {isEdit ? 'Edit Service Request' : 'New Service Request'}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {isEdit ? 'Update the service request details' : 'Create a new service request'}
          </Typography>
        </Box>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <Paper sx={{ p: 4, borderRadius: 3 }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="serviceNumber"
                  control={control}
                  rules={{ 
                    required: 'Service number is required',
                    minLength: {
                      value: 3,
                      message: 'Service number must be at least 3 characters'
                    },
                    maxLength: {
                      value: 100,
                      message: 'Service number cannot exceed 100 characters'
                    }
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Service Request Number *"
                      error={!!errors.serviceNumber}
                      helperText={errors.serviceNumber?.message}
                      disabled={mutation.isLoading}
                      placeholder="Enter service request number (min 3 characters)"
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Controller
                  name="node"
                  control={control}
                  rules={{
                    maxLength: {
                      value: 100,
                      message: 'Node cannot exceed 100 characters'
                    }
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Node"
                      error={!!errors.node}
                      helperText={errors.node?.message}
                      disabled={mutation.isLoading}
                      placeholder="Enter node information"
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Controller
                  name="issue"
                  control={control}
                  rules={{
                    maxLength: {
                      value: 500,
                      message: 'Issue cannot exceed 500 characters'
                    }
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Issue"
                      error={!!errors.issue}
                      helperText={errors.issue?.message}
                      disabled={mutation.isLoading}
                      placeholder="Describe the issue"
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Controller
                  name="status"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      fullWidth
                      label="Status"
                      disabled={mutation.isLoading}
                    >
                      <MenuItem value="open">Open</MenuItem>
                      <MenuItem value="in-progress">In Progress</MenuItem>
                      <MenuItem value="closed">Closed</MenuItem>
                    </TextField>
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Controller
                  name="openDate"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      type="datetime-local"
                      label="Open Date"
                      InputLabelProps={{ shrink: true }}
                      disabled={mutation.isLoading}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Controller
                  name="closedDate"
                  control={control}
                  rules={{
                    validate: (value) => {
                      // Rule 1: Open status cannot have a closed date
                      if (status === 'open' && value) {
                        return 'Open status requests cannot have a closed date';
                      }
                      
                      // Rule 2: Closed status must have a closed date
                      if (status === 'closed' && !value) {
                        return 'Closed status requests must have a closed date';
                      }
                      
                      // Rule 3: Closed date cannot be earlier than open date
                      if (value && openDate) {
                        const openDateTime = new Date(openDate);
                        const closedDateTime = new Date(value);
                        
                        if (closedDateTime < openDateTime) {
                          return 'Closed date cannot be earlier than open date';
                        }
                      }
                      
                      return true;
                    }
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      type="datetime-local"
                      label="Closed Date"
                      error={!!errors.closedDate}
                      helperText={errors.closedDate?.message || 'Required for closed status, forbidden for open status'}
                      InputLabelProps={{ shrink: true }}
                      disabled={mutation.isLoading}
                      placeholder="Select closed date and time"
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Controller
                  name="responsePersonMobitel"
                  control={control}
                  rules={{
                    maxLength: {
                      value: 100,
                      message: 'Mobitel response person name cannot exceed 100 characters'
                    }
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Response Person (Mobitel)"
                      error={!!errors.responsePersonMobitel}
                      helperText={errors.responsePersonMobitel?.message}
                      disabled={mutation.isLoading}
                      placeholder="Mobitel contact person"
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Controller
                  name="responsePersonHuawei"
                  control={control}
                  rules={{
                    maxLength: {
                      value: 100,
                      message: 'Huawei response person name cannot exceed 100 characters'
                    }
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Response Person (Huawei)"
                      error={!!errors.responsePersonHuawei}
                      helperText={errors.responsePersonHuawei?.message}
                      disabled={mutation.isLoading}
                      placeholder="Huawei contact person"
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12}>
                <Controller
                  name="description"
                  control={control}
                  rules={{
                    maxLength: {
                      value: 2000,
                      message: 'Description cannot exceed 2000 characters'
                    }
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      multiline
                      rows={4}
                      label="Description"
                      error={!!errors.description}
                      helperText={errors.description?.message || `${field.value?.length || 0}/2000 characters`}
                      disabled={mutation.isLoading}
                      placeholder="Detailed description of the service request"
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12}>
                <Controller
                  name="workAroundRectification"
                  control={control}
                  rules={{
                    maxLength: {
                      value: 2000,
                      message: 'Work around/rectification cannot exceed 2000 characters'
                    }
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      multiline
                      rows={4}
                      label="Work Around / Rectification"
                      error={!!errors.workAroundRectification}
                      helperText={errors.workAroundRectification?.message || `${field.value?.length || 0}/2000 characters`}
                      disabled={mutation.isLoading}
                      placeholder="Steps taken to resolve or work around the issue"
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12}>
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                  <Button
                    variant="outlined"
                    onClick={() => navigate('/requests')}
                    disabled={mutation.isLoading}
                    sx={{ px: 4 }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={mutation.isLoading}
                    sx={{ px: 4 }}
                  >
                    {mutation.isLoading
                      ? (isEdit ? 'Updating...' : 'Creating...')
                      : (isEdit ? 'Update' : 'Create')}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </Paper>
      </motion.div>
    </Box>
  );
};

export default AddEditRequestPage;