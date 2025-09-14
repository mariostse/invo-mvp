import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CustomerCard, CustomerProfileView } from '../components';
import { CustomerAttributes } from '../types/customer';

// Example usage of CustomerCard component
const CustomerCardExample: React.FC = () => {
  const [editingCustomer, setEditingCustomer] = useState<CustomerAttributes | null>(null);

  // Mock customer data
  const mockCustomer: CustomerAttributes = {
    id: 1,
    name: 'Maria Jones',
    email: 'maria.jones@bluerock.com',
    phone: '+1-555-0123',
    address: '123 Business St, Suite 100, New York, NY 10001, USA',
    paymentTerms: 'Net 30',
    website: 'https://bluerock.com',
    createdAt: new Date('2023-06-15T00:00:00Z'),
    updatedAt: new Date('2024-01-20T00:00:00Z')
  };

  const handleEditCustomer = (customer: CustomerAttributes) => {
    setEditingCustomer(customer);
    console.log('Edit customer:', customer);
  };

  const handleMessageCustomer = (customer: CustomerAttributes) => {
    console.log('Message customer:', customer);
    // Implement messaging functionality
  };

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">Customer Card Example</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Example Customer Card */}
          <CustomerCard
            customer={mockCustomer}
            onEdit={handleEditCustomer}
            onMessage={handleMessageCustomer}
            className="col-span-1"
          />
          
          {/* You can add more customer cards here */}
          <CustomerCard
            customer={{
              ...mockCustomer,
              id: 2,
              name: 'John Smith',
              email: 'john.smith@techcorp.com',
              address: '456 Tech Ave, San Francisco, CA 94105, USA'
            }}
            onEdit={handleEditCustomer}
            onMessage={handleMessageCustomer}
            className="col-span-1"
          />
          
          <CustomerCard
            customer={{
              ...mockCustomer,
              id: 3,
              name: 'Sarah Wilson',
              email: 'sarah.wilson@designstudio.com',
              address: '789 Design Blvd, Austin, TX 78701, USA'
            }}
            onEdit={handleEditCustomer}
            onMessage={handleMessageCustomer}
            className="col-span-1"
          />
        </div>

        {/* Instructions */}
        <div className="mt-12 bg-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-semibold text-white mb-4">How to Use CustomerCard</h2>
          <div className="text-gray-300 space-y-2">
            <p>• <strong>Expandable:</strong> Click the chevron button to expand/collapse customer details</p>
            <p>• <strong>Quick Stats:</strong> Shows total paid, outstanding amount, and recent invoices</p>
            <p>• <strong>Actions:</strong> Edit and message buttons for customer management</p>
            <p>• <strong>Full Profile:</strong> Click "View Full Profile" to open detailed customer information</p>
            <p>• <strong>Financial Data:</strong> Displays comprehensive payment history and invoice status</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerCardExample;
