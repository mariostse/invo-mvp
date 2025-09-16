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
  viewMode?: 'grid' | 'list';
  onEdit: (customer: any) => void;
  onDelete: (customer: any) => void;
  onCreateInvoice: (customer: any) => void;
  onViewDetails: (customer: any) => void;
}

const CustomerCard: React.FC<CustomerCardProps> = ({
  customer,
  viewMode = 'grid',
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

  if (viewMode === 'list') {
    return (
      <div className="bg-card border border-border rounded-xl transition-all duration-200 group cursor-pointer hover:border-primary">
        <div className="p-4">
          <div className="flex items-center justify-between">
            {/* Left: Customer Name and Email */}
            <div className="flex items-center space-x-3 flex-shrink-0">
              <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg flex items-center justify-center text-primary font-semibold border border-primary/20">
                {getInitials(customer.name)}
              </div>
              <div>
                <h3 className="font-semibold text-foreground text-lg leading-tight">
                  {customer.name}
                </h3>
                <p className="text-sm text-muted-foreground">{customer.email}</p>
              </div>
            </div>

            {/* Middle: Address */}
            <div className="flex-1 flex items-center justify-center px-4">
              {customer.address && (
                <div className="text-sm text-foreground text-center">
                  {customer.address}
                </div>
              )}
            </div>

            {/* Right: Revenue, Invoices, and Actions */}
            <div className="flex items-center space-x-4 flex-shrink-0">
              {/* Stats */}
              {customer.stats && (
                <div className="flex items-center space-x-3 text-sm">
                  <div className="text-right">
                    <div className="font-semibold text-foreground">
                      {formatCurrency(customer.stats.totalRevenue)}
                    </div>
                    <div className="text-muted-foreground">Revenue</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-foreground">
                      {customer.stats.totalInvoices}
                    </div>
                    <div className="text-muted-foreground">Invoices</div>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => onCreateInvoice(customer)}
                  className="btn btn-secondary btn-sm flex items-center justify-center space-x-2"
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
          </div>
        </div>
      </div>
    );
  }

  // Grid view (original layout)
  return (
    <div className="bg-card border border-border rounded-xl transition-all duration-200 group cursor-pointer hover:border-primary p-4">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg flex items-center justify-center text-primary font-semibold text-sm border border-primary/20">
            {getInitials(customer.name)}
          </div>
          <div>
            <h3 className="font-semibold text-foreground text-base leading-tight">
              {customer.name}
            </h3>
            <p className="text-xs text-muted-foreground">{customer.email}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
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

      {/* Contact Information */}
      <div className="space-y-1 mb-3">
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <Mail className="h-4 w-4" />
          <a 
            href={`mailto:${customer.email}`}
            className="text-muted-foreground"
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
        <div className="grid grid-cols-2 gap-3 mb-3 p-2 bg-muted/50 rounded-lg">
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
        <div className="flex items-center space-x-2 text-xs text-muted-foreground mb-3">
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
          className="btn btn-outline btn-sm flex items-center justify-center px-3 text-destructive"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default CustomerCard;