import React, { useState, useMemo } from 'react';
import {
  Box,
  TextField,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Typography,
  Chip,
  InputAdornment,
  IconButton,
  Collapse,
  Divider,
  useTheme
} from '@mui/material';
import {
  Search as SearchIcon,
  Person as PersonIcon,
  Business as BusinessIcon,
  Receipt as ReceiptIcon,
  Settings as SettingsIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon
} from '@mui/icons-material';
import { TemplateVariable } from '../../types/email';

interface VariableInserterProps {
  variables: TemplateVariable[];
  onInsert: (variable: string) => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
}

const VariableInserter: React.FC<VariableInserterProps> = ({
  variables,
  onInsert,
  searchTerm,
  onSearchChange
}) => {
  const theme = useTheme();
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['customer', 'invoice']));

  // Group variables by category
  const groupedVariables = useMemo(() => {
    const grouped: Record<string, TemplateVariable[]> = {};
    variables.forEach(variable => {
      if (!grouped[variable.category]) {
        grouped[variable.category] = [];
      }
      grouped[variable.category].push(variable);
    });
    return grouped;
  }, [variables]);

  // Filter variables based on search term
  const filteredVariables = useMemo(() => {
    if (!searchTerm) return groupedVariables;
    
    const filtered: Record<string, TemplateVariable[]> = {};
    Object.entries(groupedVariables).forEach(([category, vars]) => {
      const filteredVars = vars.filter(variable =>
        variable.key.toLowerCase().includes(searchTerm.toLowerCase()) ||
        variable.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
      if (filteredVars.length > 0) {
        filtered[category] = filteredVars;
      }
    });
    return filtered;
  }, [groupedVariables, searchTerm]);

  // Get category icon
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'customer':
        return <PersonIcon color="primary" />;
      case 'company':
        return <BusinessIcon color="primary" />;
      case 'invoice':
        return <ReceiptIcon color="primary" />;
      case 'system':
        return <SettingsIcon color="primary" />;
      default:
        return <SettingsIcon color="primary" />;
    }
  };

  // Get category display name
  const getCategoryName = (category: string) => {
    switch (category) {
      case 'customer':
        return 'Customer Information';
      case 'company':
        return 'Company Information';
      case 'invoice':
        return 'Invoice Details';
      case 'system':
        return 'System Variables';
      default:
        return category.charAt(0).toUpperCase() + category.slice(1);
    }
  };

  // Toggle category expansion
  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  // Handle variable insertion
  const handleVariableClick = (variable: TemplateVariable) => {
    onInsert(`{{${variable.key}}}`);
  };

  // Get category color
  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'customer':
        return theme.palette.primary.main;
      case 'company':
        return theme.palette.secondary.main;
      case 'invoice':
        return theme.palette.success.main;
      case 'system':
        return theme.palette.info.main;
      default:
        return theme.palette.grey[500];
    }
  };

  return (
    <Box>
      {/* Search Input */}
      <TextField
        fullWidth
        size="small"
        placeholder="Search variables..."
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon color="action" />
            </InputAdornment>
          ),
          endAdornment: searchTerm && (
            <InputAdornment position="end">
              <IconButton
                size="small"
                onClick={() => onSearchChange('')}
                edge="end"
              >
                <Typography variant="caption" color="text.secondary">
                  Clear
                </Typography>
              </IconButton>
            </InputAdornment>
          )
        }}
        sx={{ mb: 2 }}
      />

      {/* Variables List */}
      <Box maxHeight={400} overflow="auto">
        {Object.entries(filteredVariables).map(([category, vars]) => (
          <Box key={category} mb={1}>
            {/* Category Header */}
            <Box
              display="flex"
              alignItems="center"
              justifyContent="space-between"
              sx={{
                p: 1,
                backgroundColor: theme.palette.grey[50],
                borderRadius: 1,
                cursor: 'pointer',
                '&:hover': {
                  backgroundColor: theme.palette.grey[100]
                }
              }}
              onClick={() => toggleCategory(category)}
            >
              <Box display="flex" alignItems="center" gap={1}>
                {getCategoryIcon(category)}
                <Typography variant="subtitle2" fontWeight="medium">
                  {getCategoryName(category)}
                </Typography>
                <Chip
                  label={vars.length}
                  size="small"
                  sx={{
                    backgroundColor: getCategoryColor(category),
                    color: 'white',
                    fontSize: '0.75rem',
                    height: 20
                  }}
                />
              </Box>
              {expandedCategories.has(category) ? (
                <ExpandLessIcon color="action" />
              ) : (
                <ExpandMoreIcon color="action" />
              )}
            </Box>

            {/* Category Variables */}
            <Collapse in={expandedCategories.has(category)}>
              <List dense sx={{ py: 0 }}>
                {vars.map((variable, index) => (
                  <React.Fragment key={variable.key}>
                    <ListItem
                      onClick={() => handleVariableClick(variable)}
                      sx={{
                        py: 1,
                        px: 2,
                        cursor: 'pointer',
                        '&:hover': {
                          backgroundColor: 'action.hover'
                        }
                      }}
                    >
                      <ListItemText
                        primary={
                          <Box display="flex" alignItems="center" gap={1}>
                            <Typography variant="body2" fontFamily="monospace" color="primary">
                              {`{{${variable.key}}}`}
                            </Typography>
                          </Box>
                        }
                        secondary={
                          <Typography variant="caption" color="text.secondary">
                            {variable.description}
                          </Typography>
                        }
                      />
                    </ListItem>
                    {index < vars.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </Collapse>
          </Box>
        ))}
      </Box>

      {/* No Results */}
      {Object.keys(filteredVariables).length === 0 && searchTerm && (
        <Box textAlign="center" py={3}>
          <Typography variant="body2" color="text.secondary">
            No variables found matching "{searchTerm}"
          </Typography>
        </Box>
      )}

      {/* Empty State */}
      {Object.keys(filteredVariables).length === 0 && !searchTerm && (
        <Box textAlign="center" py={3}>
          <Typography variant="body2" color="text.secondary">
            No variables available
          </Typography>
        </Box>
      )}

      {/* Help Text */}
      <Box sx={{ mt: 2, p: 2, bgcolor: 'info.50', borderRadius: 1 }}>
        <Typography variant="caption" color="text.secondary">
          <strong>Tip:</strong> Click on any variable to insert it into your template. 
          Variables will be automatically replaced with actual data when emails are sent.
        </Typography>
      </Box>
    </Box>
  );
};

export default VariableInserter;
