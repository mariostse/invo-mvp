import React from 'react';
import { 
  Mail, 
  Edit, 
  Trash2, 
  FileText, 
  MoreVertical,
  DollarSign,
  Calendar
} from 'lucide-react';
import { Button } from '../../common/components/ui';

interface CustomerCardProps {
  customer: {
    id: number;
    name: string;
    email: string;
    address?: string;
    paymentTerms?: string;
    stats?: {
      totalInvoices: number;
      totalRevenue: number;
      lastInvoiceDate?: Date | null;
    };
  };
  onEdit: (customer: any) => void;
  onDelete: (customer: any) => void;
  onCreateInvoice: (customer: any) => void;
  onViewDetails: (customer: any) => void;
}

const CustomerCard: React.FC<CustomerCardProps> = ({
  customer,
  onEdit,
  onDelete,
  onCreateInvoice,
  onViewDetails
}) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (date: Date | null) => {
    if (!date) return 'Never';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="bg-card rounded-lg border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-200 p-6 group">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg flex items-center justify-center text-primary font-semibold text-lg border border-primary/20">
            {getInitials(customer.name)}
          </div>
          <div>
            <h3 className="font-semibold text-foreground text-lg leading-tight">
              {customer.name}
            </h3>
            <p className="text-sm text-muted-foreground">{customer.email}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onViewDetails(customer)}
              className="h-8 w-8 p-0"
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Contact Information */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <Mail className="h-4 w-4" />
          <a 
            href={`mailto:${customer.email}`}
            className="hover:text-primary transition-colors"
          >
            {customer.email}
          </a>
        </div>
        
        {customer.address && (
          <div className="text-sm text-muted-foreground">
            <p className="line-clamp-2">{customer.address}</p>
          </div>
        )}

        {customer.paymentTerms && (
          <div className="text-sm text-muted-foreground">
            <span className="font-medium">Payment Terms:</span> {customer.paymentTerms}
          </div>
        )}
      </div>

      {/* Stats */}
      {customer.stats && (
        <div className="grid grid-cols-2 gap-4 mb-4 p-3 bg-muted/50 rounded-lg">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-1 text-sm text-muted-foreground mb-1">
              <FileText className="h-4 w-4" />
              <span>Invoices</span>
            </div>
            <div className="font-semibold text-foreground">
              {customer.stats.totalInvoices}
            </div>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center space-x-1 text-sm text-muted-foreground mb-1">
              <DollarSign className="h-4 w-4" />
              <span>Revenue</span>
            </div>
            <div className="font-semibold text-foreground">
              {formatCurrency(customer.stats.totalRevenue)}
            </div>
          </div>
        </div>
      )}

      {/* Last Invoice */}
      {customer.stats?.lastInvoiceDate && (
        <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-4">
          <Calendar className="h-4 w-4" />
          <span>Last invoice: {formatDate(customer.stats.lastInvoiceDate)}</span>
        </div>
      )}

      {/* Actions */}
      <div className="flex space-x-2">
        <button
          onClick={() => onCreateInvoice(customer)}
          className="flex-1 btn btn-secondary btn-sm flex items-center justify-center space-x-2"
        >
          <FileText className="h-4 w-4" />
          <span>Invoice</span>
        </button>
        
        <button
          onClick={() => onEdit(customer)}
          className="btn btn-outline btn-sm flex items-center justify-center px-3"
        >
          <Edit className="h-4 w-4" />
        </button>
        
        <button
          onClick={() => onDelete(customer)}
          className="btn btn-outline btn-sm flex items-center justify-center px-3 text-destructive hover:text-destructive hover:border-destructive/20"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default CustomerCard;