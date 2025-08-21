import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Typography,
  Divider,
  IconButton,
  useTheme,
  alpha,
} from '@mui/material';
import {
  Dashboard,
  Assignment,
  Add,
  Close,
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const SIDEBAR_WIDTH = 240;

const menuItems = [
  {
    id: 'dashboard',
    text: 'Dashboard',
    icon: Dashboard,
    path: '/dashboard',
    color: '#1976d2',
    hoverColor: 'rgba(25, 118, 210, 0.08)',
  },
  {
    id: 'requests',
    text: 'Service Requests',
    icon: Assignment,
    path: '/requests',
    color: '#00695c',
    hoverColor: 'rgba(0, 105, 92, 0.08)',
  },
  {
    id: 'new-request',
    text: 'New Request',
    icon: Add,
    path: '/requests/new',
    color: '#ff6f00',
    hoverColor: 'rgba(255, 111, 0, 0.08)',
  },
];

const Sidebar = ({ open, onClose, isMobile }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavigation = (path) => {
    navigate(path);
    if (isMobile) {
      onClose();
    }
  };

  const isActiveRoute = (path) => {
    if (path === '/dashboard') {
      return location.pathname === '/' || location.pathname === '/dashboard';
    }
    return location.pathname.startsWith(path);
  };

  const DrawerContent = () => (
    <Box sx={{ width: SIDEBAR_WIDTH, height: '100%', position: 'relative', zIndex: 1, overflow: 'hidden' }}>
      {/* Header Section */}
      <Box
        sx={{
          p: 3,
          textAlign: 'center',
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          position: 'relative',
        }}
      >
        {/* Close Button */}
        <IconButton
          onClick={onClose}
          sx={{
            position: 'absolute',
            top: 16,
            right: 16,
            backgroundColor: alpha(theme.palette.primary.main, 0.1),
            color: theme.palette.primary.main,
            '&:hover': {
              backgroundColor: alpha(theme.palette.primary.main, 0.2),
            },
            width: 32,
            height: 32,
          }}
        >
          <Close sx={{ fontSize: 18 }} />
        </IconButton>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Box
            sx={{
              width: { xs: 50, sm: 60 },
              height: { xs: 50, sm: 60 },
              mx: 'auto',
              mb: 2,
              borderRadius: 2,
              background: '#1976d2',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(25, 118, 210, 0.2)',
            }}
          >
            <Typography
              variant="h4"
              sx={{
                color: 'white',
                fontWeight: 800,
              }}
            >
              SR
            </Typography>
          </Box>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              color: theme.palette.text.primary,
              mb: 0.5,
              fontSize: { xs: '1rem', sm: '1.25rem' },
            }}
          >
            SR Dashboard
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: theme.palette.text.secondary,
              fontWeight: 500,
              fontSize: { xs: '0.7rem', sm: '0.75rem' },
            }}
          >
            SLTMobitel Service Requests
          </Typography>
        </motion.div>
      </Box>

      {/* Navigation Menu */}
      <Box sx={{ p: 2 }}>
        <List sx={{ p: 0 }}>
          {menuItems.map((item, index) => {
            const isActive = isActiveRoute(item.path);
            const Icon = item.icon;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <ListItem sx={{ p: 0, mb: 1 }}>
                  <ListItemButton
                    onClick={() => handleNavigation(item.path)}
                    sx={{
                      borderRadius: 2,
                      py: { xs: 1, sm: 1.5 },
                      px: 2,
                      transition: 'all 0.3s ease-in-out',
                      backgroundColor: isActive ? item.hoverColor : 'transparent',
                      border: isActive
                        ? `2px solid ${item.color}`
                        : '2px solid transparent',
                      position: 'relative',
                      overflow: 'hidden',
                      '&:hover': {
                        backgroundColor: item.hoverColor,
                        transform: 'translateX(6px)',
                        boxShadow: `0 4px 15px ${item.hoverColor}`,
                      },
                      '&::before': isActive ? {
                        content: '""',
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        bottom: 0,
                        width: '4px',
                        background: item.color,
                      } : {},
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        color: isActive ? item.color : theme.palette.text.secondary,
                        minWidth: { xs: 35, sm: 40 },
                        '& svg': {
                          fontSize: { xs: '1.2rem', sm: '1.5rem' },
                        },
                      }}
                    >
                      <Icon />
                    </ListItemIcon>
                    <ListItemText
                      primary={item.text}
                      primaryTypographyProps={{
                        fontWeight: isActive ? 600 : 500,
                        fontSize: { xs: '0.875rem', sm: '1rem' },
                        color: isActive ? item.color : theme.palette.text.primary,
                      }}
                    />
                  </ListItemButton>
                </ListItem>
              </motion.div>
            );
          })}
        </List>
      </Box>

      <Divider sx={{ mx: 2 }} />

      {/* Footer */}
      <Box
        sx={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          p: 3,
          textAlign: 'center',
        }}
      >
        <Typography
          variant="caption"
          sx={{
            color: theme.palette.text.secondary,
            display: 'block',
            mb: 1,
          }}
        >
          © 2024 SLTMobitel
        </Typography>
        <Typography
          variant="caption"
          sx={{
            color: theme.palette.text.secondary,
            fontWeight: 500,
          }}
        >
          Version 2.0.0
        </Typography>
      </Box>
    </Box>
  );

  if (isMobile) {
    return (
      <Drawer
        variant="temporary"
        anchor="left"
        open={open}
        onClose={onClose}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile
        }}
        PaperProps={{
          sx: {
            background: '#ffffff',
            backgroundImage: 'none',
            boxShadow: theme.shadows[8],
          },
        }}
      >
        <DrawerContent />
      </Drawer>
    );
  }

  return (
    <motion.div
      initial={{ x: -SIDEBAR_WIDTH }}
      animate={{ x: open ? 0 : -SIDEBAR_WIDTH }}
      exit={{ x: -SIDEBAR_WIDTH }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 30,
        duration: 0.3
      }}
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        width: SIDEBAR_WIDTH,
        height: '100vh',
        zIndex: theme.zIndex.drawer,
        background: '#ffffff',
        borderRight: `1px solid ${alpha(theme.palette.divider, 0.12)}`,
        boxShadow: '2px 0 8px rgba(0, 0, 0, 0.1)',
      }}
    >
      <DrawerContent />
    </motion.div>
  );
};

export default Sidebar;