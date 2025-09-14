import React, { useState } from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  Box,
  Typography,
  Chip,
  IconButton,
  Tooltip,
  Paper,
  Divider,
  useTheme
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Timeline as TimelineIcon,
  Email as EmailIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';
import { ReminderRule, EmailTemplate } from '../../types/reminder';

interface ReminderTimelineProps {
  reminders: ReminderRule[];
  onChange: (reminders: ReminderRule[]) => void;
  readOnly?: boolean;
  emailTemplates: EmailTemplate[];
  onEditRule?: (index: number) => void;
  onDeleteRule?: (index: number) => void;
}

const ReminderTimeline: React.FC<ReminderTimelineProps> = ({
  reminders,
  onChange,
  readOnly = false,
  emailTemplates,
  onEditRule,
  onDeleteRule
}) => {
  const theme = useTheme();
  const [hoveredRule, setHoveredRule] = useState<number | null>(null);

  const sortedReminders = [...reminders].sort((a, b) => a.daysOffset - b.daysOffset);

  const getTimelinePosition = (daysOffset: number) => {
    // Convert days offset to percentage position on timeline
    // -30 to +90 days maps to 0% to 100%
    const minDays = -30;
    const maxDays = 90;
    const range = maxDays - minDays;
    const position = ((daysOffset - minDays) / range) * 100;
    return Math.max(0, Math.min(100, position));
  };

  const getRuleColor = (daysOffset: number, enabled: boolean) => {
    if (!enabled) return theme.palette.grey[400];
    
    if (daysOffset < 0) return theme.palette.info.main; // Before due - blue
    if (daysOffset === 0) return theme.palette.warning.main; // On due - orange
    if (daysOffset <= 7) return theme.palette.warning.dark; // 1 week after - dark orange
    if (daysOffset <= 14) return theme.palette.error.light; // 2 weeks after - light red
    return theme.palette.error.main; // 3+ weeks after - red
  };

  const getRuleIcon = (daysOffset: number) => {
    if (daysOffset < 0) return <EmailIcon fontSize="small" />;
    if (daysOffset === 0) return <WarningIcon fontSize="small" />;
    return <WarningIcon fontSize="small" />;
  };

  const getDaysLabel = (days: number) => {
    if (days === 0) return 'Due Date';
    if (days > 0) return `+${days}d`;
    return `${days}d`;
  };

  const getTemplateName = (templateId: number) => {
    const template = emailTemplates.find(t => t.id === String(templateId));
    return template?.name || `Template ${templateId}`;
  };

  const handleRuleToggle = (index: number) => {
    if (readOnly) return;
    
    const newReminders = reminders.map((rule, i) => 
      i === index ? { ...rule, enabled: !rule.enabled } : rule
    );
    onChange(newReminders);
  };

  const handleRuleChange = (index: number, field: keyof ReminderRule, value: any) => {
    if (readOnly) return;
    
    const newReminders = reminders.map((rule, i) => 
      i === index ? { ...rule, [field]: value } : rule
    );
    onChange(newReminders);
  };

  return (
    <Card>
      <CardHeader
        title="Reminder Timeline"
        subheader="Visual representation of your reminder schedule"
        avatar={<TimelineIcon color="primary" />}
      />
      
      <CardContent>
        {/* Timeline Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="body2" color="text.secondary">
            Before Due Date
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Due Date
          </Typography>
          <Typography variant="body2" color="text.secondary">
            After Due Date
          </Typography>
        </Box>

        {/* Main Timeline */}
        <Box position="relative" mb={4}>
          {/* Timeline Track */}
          <Box
            sx={{
              height: 8,
              backgroundColor: theme.palette.grey[200],
              borderRadius: 4,
              position: 'relative'
            }}
          >
            {/* Due Date Marker */}
            <Box
              sx={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
                width: 16,
                height: 16,
                backgroundColor: theme.palette.warning.main,
                borderRadius: '50%',
                border: `3px solid ${theme.palette.background.paper}`,
                zIndex: 2
              }}
            />
            
            {/* Due Date Label */}
            <Typography
              variant="caption"
              sx={{
                position: 'absolute',
                left: '50%',
                top: 20,
                transform: 'translateX(-50%)',
                fontWeight: 'bold',
                color: theme.palette.warning.main
              }}
            >
              DUE
            </Typography>
          </Box>

          {/* Reminder Points */}
          {sortedReminders.map((rule, index) => {
            const position = getTimelinePosition(rule.daysOffset);
            const color = getRuleColor(rule.daysOffset, rule.enabled ?? false);
            const isHovered = hoveredRule === index;
            
            return (
              <Box
                key={index}
                sx={{
                  position: 'absolute',
                  left: `${position}%`,
                  top: -4,
                  transform: 'translateX(-50%)',
                  zIndex: 3
                }}
                onMouseEnter={() => setHoveredRule(index)}
                onMouseLeave={() => setHoveredRule(null)}
              >
                {/* Reminder Point */}
                <Box
                  sx={{
                    width: 20,
                    height: 20,
                    backgroundColor: color,
                    borderRadius: '50%',
                    border: `3px solid ${theme.palette.background.paper}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: readOnly ? 'default' : 'pointer',
                    transition: 'all 0.2s ease',
                    transform: isHovered ? 'scale(1.2)' : 'scale(1)',
                    boxShadow: isHovered ? theme.shadows[8] : theme.shadows[2]
                  }}
                  onClick={() => handleRuleToggle(index)}
                >
                  {getRuleIcon(rule.daysOffset)}
                </Box>

                {/* Days Label */}
                <Typography
                  variant="caption"
                  sx={{
                    position: 'absolute',
                    top: 25,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    fontWeight: 'bold',
                    color: color,
                    whiteSpace: 'nowrap'
                  }}
                >
                  {getDaysLabel(rule.daysOffset)}
                </Typography>

                {/* Hover Tooltip */}
                {isHovered && (
                  <Paper
                    elevation={8}
                    sx={{
                      position: 'absolute',
                      top: 50,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      p: 2,
                      minWidth: 200,
                      zIndex: 10,
                      backgroundColor: theme.palette.background.paper
                    }}
                  >
                    <Typography variant="subtitle2" gutterBottom>
                      {getDaysLabel(rule.daysOffset)} Reminder
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Template: {getTemplateName(rule.emailTemplateId ?? 0)}
                    </Typography>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography variant="body2" color="text.secondary">
                        Status:
                      </Typography>
                      {rule.enabled ? (
                        <Chip
                          icon={<CheckCircleIcon />}
                          label="Active"
                          size="small"
                          color="success"
                        />
                      ) : (
                        <Chip
                          icon={<WarningIcon />}
                          label="Disabled"
                          size="small"
                          color="default"
                        />
                      )}
                    </Box>
                    
                    {!readOnly && (
                      <Box display="flex" gap={1} mt={1}>
                        <IconButton
                          size="small"
                          onClick={() => onEditRule?.(index)}
                          color="primary"
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => onDeleteRule?.(index)}
                          color="error"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    )}
                  </Paper>
                )}
              </Box>
            );
          })}
        </Box>

        {/* Legend */}
        <Box display="flex" flexWrap="wrap" gap={2} mb={3}>
          <Box display="flex" alignItems="center" gap={1}>
            <Box
              sx={{
                width: 16,
                height: 16,
                backgroundColor: theme.palette.info.main,
                borderRadius: '50%'
              }}
            />
            <Typography variant="caption">Before Due</Typography>
          </Box>
          <Box display="flex" alignItems="center" gap={1}>
            <Box
              sx={{
                width: 16,
                height: 16,
                backgroundColor: theme.palette.warning.main,
                borderRadius: '50%'
              }}
            />
            <Typography variant="caption">Due Date</Typography>
          </Box>
          <Box display="flex" alignItems="center" gap={1}>
            <Box
              sx={{
                width: 16,
                height: 16,
                backgroundColor: theme.palette.error.light,
                borderRadius: '50%'
              }}
            />
            <Typography variant="caption">1-2 Weeks Overdue</Typography>
          </Box>
          <Box display="flex" alignItems="center" gap={1}>
            <Box
              sx={{
                width: 16,
                height: 16,
                backgroundColor: theme.palette.error.main,
                borderRadius: '50%'
              }}
            />
            <Typography variant="caption">3+ Weeks Overdue</Typography>
          </Box>
          <Box display="flex" alignItems="center" gap={1}>
            <Box
              sx={{
                width: 16,
                height: 16,
                backgroundColor: theme.palette.grey[400],
                borderRadius: '50%'
              }}
            />
            <Typography variant="caption">Disabled</Typography>
          </Box>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Reminder List */}
        <Box>
          <Typography variant="h6" gutterBottom>
            Reminder Details
          </Typography>
          
          {sortedReminders.length === 0 ? (
            <Typography variant="body2" color="text.secondary" textAlign="center" py={3}>
              No reminders configured. Add reminders to see them here.
            </Typography>
          ) : (
            <Box display="flex" flexDirection="column" gap={1}>
              {sortedReminders.map((rule, index) => (
                <Paper
                  key={index}
                  elevation={1}
                  sx={{
                    p: 2,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    opacity: rule.enabled ? 1 : 0.6
                  }}
                >
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      backgroundColor: getRuleColor(rule.daysOffset, rule.enabled ?? false),
                      borderRadius: '50%'
                    }}
                  />
                  
                  <Typography variant="body2" sx={{ minWidth: 80 }}>
                    {getDaysLabel(rule.daysOffset)}
                  </Typography>
                  
                  <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
                    {getTemplateName(rule.emailTemplateId ?? 0)}
                  </Typography>
                  
                  <Chip
                    label={rule.enabled ? 'Active' : 'Disabled'}
                    size="small"
                    color={rule.enabled ? 'success' : 'default'}
                    icon={rule.enabled ? <CheckCircleIcon /> : <WarningIcon />}
                  />
                  
                  {!readOnly && (
                    <Box display="flex" gap={1}>
                      <IconButton
                        size="small"
                        onClick={() => onEditRule?.(index)}
                        color="primary"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => onDeleteRule?.(index)}
                        color="error"
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  )}
                </Paper>
              ))}
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default ReminderTimeline;
