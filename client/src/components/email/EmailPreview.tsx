import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardHeader,
  CardContent,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  Chip,
  Alert,
  Divider,
  useTheme,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Computer as DesktopIcon,
  Phone as MobileIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { EmailPreviewData, ValidationResult, AccessibilityScore, ClientCompatibility } from '../../types/email';

interface EmailPreviewProps {
  htmlContent: string;
  textContent: string;
  subject: string;
  previewData: EmailPreviewData;
  device: 'desktop' | 'mobile';
  onDeviceChange: (device: 'desktop' | 'mobile') => void;
  validation?: ValidationResult;
  accessibility?: AccessibilityScore;
  compatibility?: ClientCompatibility;
  onRefresh?: () => void;
}

const EmailPreview: React.FC<EmailPreviewProps> = ({
  htmlContent,
  textContent,
  subject,
  previewData,
  device,
  onDeviceChange,
  validation,
  accessibility,
  compatibility,
  onRefresh
}) => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState<'html' | 'text'>('html');
  const [interpolatedHtml, setInterpolatedHtml] = useState<string>('');
  const [interpolatedText, setInterpolatedText] = useState<string>('');

  // Interpolate variables in content
  useEffect(() => {
    let html = htmlContent;
    let text = textContent;

    // Replace variables with preview data
    Object.entries(previewData).forEach(([key, value]) => {
      const placeholder = `{{${key}}}`;
      const safeValue = value || '';
      
      html = html.replace(new RegExp(placeholder, 'g'), String(safeValue));
      text = text.replace(new RegExp(placeholder, 'g'), String(safeValue));
    });

    setInterpolatedHtml(html);
    setInterpolatedText(text);
  }, [htmlContent, textContent, previewData]);

  // Get validation status
  const getValidationStatus = () => {
    if (!validation) return null;

    if (validation.errors.length === 0 && validation.warnings.length === 0) {
      return { status: 'success', icon: <CheckIcon />, message: 'Template validation passed' };
    }

    if (validation.errors.length === 0) {
      return { status: 'warning', icon: <WarningIcon />, message: `${validation.warnings.length} warnings found` };
    }

    return { status: 'error', icon: <ErrorIcon />, message: `${validation.errors.length} errors found` };
  };

  // Get accessibility status
  const getAccessibilityStatus = () => {
    if (!accessibility) return null;

    const colorMap = {
      excellent: 'success',
      good: 'success',
      fair: 'warning',
      poor: 'error'
    } as const;

    return {
      color: colorMap[accessibility.level],
      score: accessibility.score,
      level: accessibility.level
    };
  };

  // Get compatibility status
  const getCompatibilityStatus = () => {
    if (!compatibility) return null;

    const getStatusColor = (status: string) => {
      switch (status) {
        case 'compatible': return 'success';
        case 'partial': return 'warning';
        case 'incompatible': return 'error';
        default: return 'default';
      }
    };

    return {
      gmail: { status: compatibility.gmail, color: getStatusColor(String(compatibility.gmail)) },
      outlook: { status: compatibility.outlook, color: getStatusColor(String(compatibility.outlook)) },
      apple: { status: compatibility.apple, color: getStatusColor(String(compatibility.apple)) },
      thunderbird: { status: compatibility.thunderbird, color: getStatusColor(String(compatibility.thunderbird)) }
    };
  };

  const validationStatus = getValidationStatus();
  const accessibilityStatus = getAccessibilityStatus();
  const compatibilityStatus = getCompatibilityStatus();

  return (
    <Card>
      <CardHeader
        title="Email Preview"
        subheader={`Previewing as ${device === 'mobile' ? 'mobile' : 'desktop'} device`}
        action={
          <Box display="flex" gap={1} alignItems="center">
            <ToggleButtonGroup
              value={device}
              exclusive
              onChange={(_, newDevice) => newDevice && onDeviceChange(newDevice)}
              size="small"
            >
              <ToggleButton value="desktop">
                <DesktopIcon />
              </ToggleButton>
              <ToggleButton value="mobile">
                <MobileIcon />
              </ToggleButton>
            </ToggleButtonGroup>
            {onRefresh && (
              <Tooltip title="Refresh preview">
                <IconButton onClick={onRefresh} size="small">
                  <RefreshIcon />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        }
      />
      
      <CardContent>
        {/* Subject Line Preview */}
        <Box mb={2}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Subject Line:
          </Typography>
          <Typography variant="body1" fontWeight="medium">
            {subject}
          </Typography>
        </Box>

        {/* Validation Status */}
        {validationStatus && (
          <Box mb={2}>
            <Alert
              severity={validationStatus.status as any}
              icon={validationStatus.icon}
              sx={{ mb: 1 }}
            >
              {validationStatus.message}
            </Alert>
            
            {/* Validation Details */}
            {validation?.errors && validation.errors.length > 0 && (
              <Box mb={1}>
                <Typography variant="caption" color="error" fontWeight="medium">
                  Errors:
                </Typography>
                {validation.errors.map((error, index) => (
                  <Typography key={index} variant="caption" display="block" color="error">
                    • {error.message}
                  </Typography>
                ))}
              </Box>
            )}
            
            {validation?.warnings && validation.warnings.length > 0 && (
              <Box mb={1}>
                <Typography variant="caption" color="warning.main" fontWeight="medium">
                  Warnings:
                </Typography>
                {validation.warnings.map((warning, index) => (
                  <Typography key={index} variant="caption" display="block" color="warning.main">
                    • {warning.message}
                  </Typography>
                ))}
              </Box>
            )}
          </Box>
        )}

        {/* Metrics Row */}
        <Box display="flex" gap={2} mb={2} flexWrap="wrap">
          {/* Accessibility Score */}
          {accessibilityStatus && (
            <Box display="flex" alignItems="center" gap={1}>
              <Chip
                icon={<CheckIcon />}
                label={`Accessibility: ${accessibilityStatus.score}/100`}
                color={accessibilityStatus.color as any}
                size="small"
              />
            </Box>
          )}

          {/* Client Compatibility */}
          {compatibilityStatus && (
            <Box display="flex" gap={1}>
              <Chip
                label={`Gmail: ${compatibilityStatus.gmail.status}`}
                color={compatibilityStatus.gmail.color as any}
                size="small"
              />
              <Chip
                label={`Outlook: ${compatibilityStatus.outlook.status}`}
                color={compatibilityStatus.outlook.color as any}
                size="small"
              />
              <Chip
                label={`Apple: ${compatibilityStatus.apple.status}`}
                color={compatibilityStatus.apple.color as any}
                size="small"
              />
            </Box>
          )}
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Content Tabs */}
        <Box mb={2}>
          <Box display="flex" gap={1}>
            <Chip
              label="HTML Preview"
              onClick={() => setActiveTab('html')}
              color={activeTab === 'html' ? 'primary' : 'default'}
              variant={activeTab === 'html' ? 'filled' : 'outlined'}
              clickable
            />
            <Chip
              label="Text Preview"
              onClick={() => setActiveTab('text')}
              color={activeTab === 'text' ? 'primary' : 'default'}
              variant={activeTab === 'text' ? 'filled' : 'outlined'}
              clickable
            />
          </Box>
        </Box>

        {/* Preview Content */}
        <Box
          sx={{
            border: `1px solid ${theme.palette.divider}`,
            borderRadius: 1,
            overflow: 'hidden',
            backgroundColor: 'white'
          }}
        >
          {activeTab === 'html' ? (
            <Box
              sx={{
                width: device === 'mobile' ? 375 : 600,
                maxWidth: '100%',
                margin: '0 auto',
                backgroundColor: 'white',
                minHeight: 400
              }}
            >
              {/* Device Frame */}
              <Box
                sx={{
                  backgroundColor: theme.palette.grey[100],
                  p: 1,
                  textAlign: 'center',
                  borderBottom: `1px solid ${theme.palette.divider}`
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  {device === 'mobile' ? '📱 Mobile View' : '💻 Desktop View'}
                </Typography>
              </Box>
              
              {/* HTML Content */}
              <Box
                dangerouslySetInnerHTML={{ __html: interpolatedHtml }}
                sx={{
                  p: 2,
                  '& img': {
                    maxWidth: '100%',
                    height: 'auto'
                  }
                }}
              />
            </Box>
          ) : (
            <Box
              sx={{
                p: 2,
                fontFamily: 'monospace',
                fontSize: '14px',
                lineHeight: 1.5,
                whiteSpace: 'pre-wrap',
                backgroundColor: 'white',
                minHeight: 400,
                maxHeight: 400,
                overflow: 'auto'
              }}
            >
              {interpolatedText}
            </Box>
          )}
        </Box>

        {/* Preview Data Info */}
        <Box sx={{ mt: 2, p: 2, bgcolor: 'info.50', borderRadius: 1 }}>
          <Typography variant="caption" color="text.secondary">
            <strong>Preview Data:</strong> This preview uses sample data. 
            Variables like {'{{customer.name}}'} and {'{{invoice.number}}'} will be replaced with actual data when emails are sent.
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default EmailPreview;
