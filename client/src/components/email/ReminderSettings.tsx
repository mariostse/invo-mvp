import React, { useState, useEffect } from 'react';
import { 
  Card, 
  CardHeader, 
  CardContent, 
  Button, 
  Switch, 
  TextField, 
  FormControl, 
  InputLabel, 
  Select, 
  MenuItem, 
  Chip, 
  Box, 
  Typography, 
  Divider,
  Alert,
  IconButton,
  Tooltip
} from '@mui/material';
import { 
  Add as AddIcon, 
  Delete as DeleteIcon, 
  Save as SaveIcon, 
  PlayCircle as TestIcon,
  Timeline as TimelineIcon
} from '@mui/icons-material';
import { ReminderSchedule, ReminderRule, EmailTemplate } from '../../types/reminder';

interface ReminderSettingsProps {
  schedule: ReminderSchedule;
  onSave: (schedule: Partial<ReminderSchedule>) => Promise<void>;
  onTest: (customerId: number) => Promise<void>;
  emailTemplates: EmailTemplate[];
  customers: Array<{ id: number; name: string; contactPerson: string }>;
}

const ReminderSettings: React.FC<ReminderSettingsProps> = ({
  schedule,
  onSave,
  onTest,
  emailTemplates,
  customers
}) => {
  const [localSchedule, setLocalSchedule] = useState<ReminderSchedule>(schedule);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | ''>('');

  useEffect(() => {
    setLocalSchedule(schedule);
  }, [schedule]);

  const handleScheduleChange = (field: keyof ReminderSchedule, value: any) => {
    setLocalSchedule(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleRuleChange = (index: number, field: keyof ReminderRule, value: any) => {
    setLocalSchedule(prev => ({
      ...prev,
      beforeDueReminders: prev.beforeDueReminders.map((rule, i) => 
        i === index ? { ...rule, [field]: value } : rule
      )
    }));
  };

  const addBeforeDueRule = () => {
    setLocalSchedule(prev => ({
      ...prev,
      beforeDueReminders: [
        ...prev.beforeDueReminders,
        {
          id: `before-${Date.now()}`,
          name: `Before Due ${prev.beforeDueReminders.length + 1}`,
          daysOffset: -7,
          isActive: true,
          templateId: '1',
          emailTemplateId: 1,
          enabled: true
        }
      ]
    }));
  };

  const removeBeforeDueRule = (index: number) => {
    setLocalSchedule(prev => ({
      ...prev,
      beforeDueReminders: prev.beforeDueReminders.filter((_, i) => i !== index)
    }));
  };

  const addAfterDueRule = () => {
    setLocalSchedule(prev => ({
      ...prev,
      afterDueReminders: [
        ...prev.afterDueReminders,
        {
          id: `after-${Date.now()}`,
          name: `After Due ${prev.afterDueReminders.length + 1}`,
          daysOffset: 7,
          isActive: true,
          templateId: '1',
          emailTemplateId: 1,
          enabled: true
        }
      ]
    }));
  };

  const removeAfterDueRule = (index: number) => {
    setLocalSchedule(prev => ({
      ...prev,
      afterDueReminders: prev.afterDueReminders.filter((_, i) => i !== index)
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(localSchedule);
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    if (!selectedCustomerId) return;
    setTesting(true);
    try {
      await onTest(selectedCustomerId as number);
    } finally {
      setTesting(false);
    }
  };

  const getDaysLabel = (days: number) => {
    if (days === 0) return 'On due date';
    if (days > 0) return `${days} day${days === 1 ? '' : 's'} after due`;
    return `${Math.abs(days)} day${Math.abs(days) === 1 ? '' : 's'} before due`;
  };

  return (
    <Card>
      <CardHeader
        title="Reminder Schedule Settings"
        subheader="Configure when and how often to send payment reminders"
        action={
          <Box display="flex" gap={1}>
            <Button
              variant="outlined"
              startIcon={<TimelineIcon />}
              onClick={() => {/* TODO: Show timeline view */}}
            >
              Timeline View
            </Button>
            <Button
              variant="contained"
              startIcon={<SaveIcon />}
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Schedule'}
            </Button>
          </Box>
        }
      />
      
      <CardContent>
        <Box display="flex" gap={3} mb={3}>
          <TextField
            label="Schedule Name"
            value={localSchedule.name}
            onChange={(e) => handleScheduleChange('name', e.target.value)}
            fullWidth
            size="small"
          />
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={localSchedule.isActive.toString()}
              onChange={(e) => handleScheduleChange('isActive', e.target.value === 'true')}
              label="Status"
            >
              <MenuItem value="true">Active</MenuItem>
              <MenuItem value="false">Inactive</MenuItem>
            </Select>
          </FormControl>
          <Switch
            checked={localSchedule.isDefault}
            onChange={(e) => handleScheduleChange('isDefault', e.target.checked)}
          />
          <Typography variant="body2" sx={{ alignSelf: 'center' }}>
            Set as default
          </Typography>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Before Due Reminders */}
        <Box mb={3}>
          <Typography variant="h6" gutterBottom>
            Reminders Before Due Date
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Send friendly reminders before the invoice is due
          </Typography>
          
          {localSchedule.beforeDueReminders.map((rule, index) => (
            <Box key={index} display="flex" gap={2} alignItems="center" mb={2}>
              <TextField
                label="Days"
                type="number"
                value={rule.daysOffset}
                onChange={(e) => handleRuleChange(index, 'daysOffset', parseInt(e.target.value))}
                size="small"
                sx={{ width: 100 }}
                inputProps={{ min: -30, max: -1 }}
              />
              <Typography variant="body2" sx={{ minWidth: 120 }}>
                {getDaysLabel(rule.daysOffset)}
              </Typography>
              <FormControl size="small" sx={{ minWidth: 200 }}>
                <InputLabel>Email Template</InputLabel>
                <Select
                  value={rule.emailTemplateId}
                  onChange={(e) => handleRuleChange(index, 'emailTemplateId', e.target.value)}
                  label="Email Template"
                >
                  {emailTemplates.map(template => (
                    <MenuItem key={template.id} value={template.id}>
                      {template.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Switch
                checked={rule.enabled}
                onChange={(e) => handleRuleChange(index, 'enabled', e.target.checked)}
              />
              <IconButton
                onClick={() => removeBeforeDueRule(index)}
                color="error"
                size="small"
              >
                <DeleteIcon />
              </IconButton>
            </Box>
          ))}
          
          <Button
            startIcon={<AddIcon />}
            onClick={addBeforeDueRule}
            variant="outlined"
            size="small"
          >
            Add Before Due Reminder
          </Button>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* On Due Date Reminder */}
        <Box mb={3}>
          <Typography variant="h6" gutterBottom>
            Due Date Reminder
          </Typography>
          <Box display="flex" gap={2} alignItems="center">
            <Switch
              checked={localSchedule.onDueReminder}
              onChange={(e) => handleScheduleChange('onDueReminder', e.target.checked)}
            />
            <Typography variant="body2">
              Send reminder on the invoice due date
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* After Due Reminders */}
        <Box mb={3}>
          <Typography variant="h6" gutterBottom>
            Reminders After Due Date
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Send escalating reminders for overdue invoices
          </Typography>
          
          {localSchedule.afterDueReminders.map((rule, index) => (
            <Box key={index} display="flex" gap={2} alignItems="center" mb={2}>
              <TextField
                label="Days"
                type="number"
                value={rule.daysOffset}
                onChange={(e) => handleRuleChange(index, 'daysOffset', parseInt(e.target.value))}
                size="small"
                sx={{ width: 100 }}
                inputProps={{ min: 1, max: 90 }}
              />
              <Typography variant="body2" sx={{ minWidth: 120 }}>
                {getDaysLabel(rule.daysOffset)}
              </Typography>
              <FormControl size="small" sx={{ minWidth: 200 }}>
                <InputLabel>Email Template</InputLabel>
                <Select
                  value={rule.emailTemplateId}
                  onChange={(e) => handleRuleChange(index, 'emailTemplateId', e.target.value)}
                  label="Email Template"
                >
                  {emailTemplates.map(template => (
                    <MenuItem key={template.id} value={template.id}>
                      {template.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Switch
                checked={rule.enabled}
                onChange={(e) => handleRuleChange(index, 'enabled', e.target.checked)}
              />
              <IconButton
                onClick={() => removeAfterDueRule(index)}
                color="error"
                size="small"
              >
                <DeleteIcon />
              </IconButton>
            </Box>
          ))}
          
          <Button
            startIcon={<AddIcon />}
            onClick={addAfterDueRule}
            variant="outlined"
            size="small"
          >
            Add After Due Reminder
          </Button>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Escalation Settings */}
        <Box mb={3}>
          <Typography variant="h6" gutterBottom>
            Escalation Settings
          </Typography>
          <Box display="flex" gap={2} alignItems="center" mb={2}>
            <Switch
              checked={localSchedule.escalationEnabled}
              onChange={(e) => handleScheduleChange('escalationEnabled', e.target.checked)}
            />
            <Typography variant="body2">
              Enable escalation for overdue invoices
            </Typography>
          </Box>
          
          {localSchedule.escalationEnabled && (
            <Box display="flex" gap={2} alignItems="center">
              <TextField
                label="Escalation Email"
                value={localSchedule.escalationEmail || ''}
                onChange={(e) => handleScheduleChange('escalationEmail', e.target.value)}
                placeholder="manager@company.com"
                size="small"
                sx={{ minWidth: 250 }}
              />
              <TextField
                label="Days After Due"
                type="number"
                value={localSchedule.escalationAfterDays || 30}
                onChange={(e) => handleScheduleChange('escalationAfterDays', parseInt(e.target.value))}
                size="small"
                sx={{ width: 150 }}
                inputProps={{ min: 1, max: 90 }}
              />
            </Box>
          )}
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Customer Filters */}
        <Box mb={3}>
          <Typography variant="h6" gutterBottom>
            Customer Filters
          </Typography>
          <Box display="flex" gap={2} alignItems="center" mb={2}>
            <Switch
              checked={localSchedule.applyToAllCustomers}
              onChange={(e) => handleScheduleChange('applyToAllCustomers', e.target.checked)}
            />
            <Typography variant="body2">
              Apply to all customers
            </Typography>
          </Box>
          
          {!localSchedule.applyToAllCustomers && (
            <Box>
              <Typography variant="body2" color="text.secondary" mb={1}>
                Exclude specific customers:
              </Typography>
              <Box display="flex" gap={1} flexWrap="wrap">
                {localSchedule.excludedCustomerIds?.map(customerId => {
                  const customer = customers.find(c => c.id === customerId);
                  return (
                    <Chip
                      key={customerId}
                      label={customer?.name || `Customer ${customerId}`}
                      onDelete={() => {
                        const newExcluded = localSchedule.excludedCustomerIds?.filter(id => id !== customerId) || [];
                        handleScheduleChange('excludedCustomerIds', newExcluded);
                      }}
                      size="small"
                    />
                  );
                })}
              </Box>
            </Box>
          )}
          
          <TextField
            label="Minimum Invoice Amount"
            type="number"
            value={localSchedule.minimumAmount || ''}
            onChange={(e) => handleScheduleChange('minimumAmount', e.target.value ? parseFloat(e.target.value) : null)}
            placeholder="0.00"
            size="small"
            sx={{ width: 200, mt: 2 }}
            InputProps={{
              startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>$</Typography>
            }}
          />
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Test Reminder */}
        <Box>
          <Typography variant="h6" gutterBottom>
            Test Reminder
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Send a test reminder to verify your settings
          </Typography>
          
          <Box display="flex" gap={2} alignItems="center">
            <FormControl size="small" sx={{ minWidth: 250 }}>
              <InputLabel>Select Customer</InputLabel>
              <Select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                label="Select Customer"
              >
                {customers.map(customer => (
                  <MenuItem key={customer.id} value={customer.id}>
                    {customer.name} - {customer.contactPerson}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
            <Button
              variant="outlined"
              startIcon={<TestIcon />}
              onClick={handleTest}
              disabled={!selectedCustomerId || testing}
            >
              {testing ? 'Sending...' : 'Send Test Reminder'}
            </Button>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ReminderSettings;
