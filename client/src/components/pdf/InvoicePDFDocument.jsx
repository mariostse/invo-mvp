import React from 'react';
import { Document, Page, Text, View, StyleSheet, Image, Font } from '@react-pdf/renderer';

// Register fonts for better typography
// Font.register({
//   family: 'Inter',
//   src: 'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiA.woff2',
// });

// Create styles
const createStyles = (customization = {}) => StyleSheet.create({
  page: {
    backgroundColor: '#FFFFFF',
    padding: 40,
    fontFamily: 'Helvetica',
  },
  header: {
    marginBottom: 30,
    paddingBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: customization.primaryColor || '#edff00',
    borderBottomStyle: 'solid',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  logo: {
    width: 80,
    height: 80,
    objectFit: 'contain',
  },
  companyInfo: {
    textAlign: 'right',
  },
  companyName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 5,
  },
  companyDetails: {
    fontSize: 9,
    color: '#6B7280',
    lineHeight: 1.4,
  },
  invoiceTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: customization.primaryColor || '#edff00',
    marginTop: 20,
    marginBottom: 10,
  },
  invoiceNumber: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 5,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  detailsColumn: {
    flex: 1,
  },
  detailsText: {
    fontSize: 10,
    color: '#374151',
    lineHeight: 1.5,
  },
  detailsLabel: {
    fontSize: 9,
    color: '#6B7280',
    marginBottom: 3,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  table: {
    marginTop: 20,
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: customization.primaryColor || '#edff00',
    padding: 10,
    fontWeight: 'bold',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    borderBottomStyle: 'solid',
    padding: 10,
  },
  tableColDescription: {
    flex: 3,
  },
  tableColQuantity: {
    flex: 1,
    textAlign: 'right',
  },
  tableColRate: {
    flex: 1,
    textAlign: 'right',
  },
  tableColAmount: {
    flex: 1,
    textAlign: 'right',
  },
  tableHeaderText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#111827',
  },
  tableCellText: {
    fontSize: 10,
    color: '#374151',
  },
  totalsSection: {
    marginTop: 20,
    alignItems: 'flex-end',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 8,
    width: 250,
  },
  totalLabel: {
    fontSize: 10,
    color: '#6B7280',
    flex: 1,
    textAlign: 'right',
    marginRight: 20,
  },
  totalValue: {
    fontSize: 10,
    color: '#111827',
    width: 100,
    textAlign: 'right',
  },
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 2,
    borderTopColor: customization.primaryColor || '#edff00',
    borderTopStyle: 'solid',
    width: 250,
  },
  grandTotalLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#111827',
    flex: 1,
    textAlign: 'right',
    marginRight: 20,
  },
  grandTotalValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: customization.primaryColor || '#111827',
    width: 100,
    textAlign: 'right',
  },
  notes: {
    marginTop: 30,
    padding: 15,
    backgroundColor: '#F9FAFB',
    borderRadius: 4,
  },
  notesTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 5,
  },
  notesText: {
    fontSize: 9,
    color: '#6B7280',
    lineHeight: 1.5,
  },
  footer: {
    marginTop: 40,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    borderTopStyle: 'solid',
    textAlign: 'center',
  },
  footerText: {
    fontSize: 8,
    color: '#9CA3AF',
  },
});

const InvoicePDFDocument = ({ 
  invoiceData, 
  companyData, 
  customization = {},
  currency = 'USD'
}) => {
  const styles = createStyles(customization);

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount || 0);
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Calculate totals
  const subtotal = invoiceData.items?.reduce((sum, item) => 
    sum + (item.quantity * item.rate), 0) || 0;
  
  const taxAmount = (subtotal * (invoiceData.tax_rate || 0)) / 100;
  const total = subtotal + taxAmount;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            {/* Company Logo */}
            {customization.show_logo !== false && companyData.logo_url && (
              <Image src={companyData.logo_url} style={styles.logo} />
            )}
            
            {/* Company Info */}
            <View style={styles.companyInfo}>
              <Text style={styles.companyName}>{companyData.name}</Text>
              {customization.show_company_address !== false && (
                <View style={styles.companyDetails}>
                  {companyData.address && <Text>{companyData.address}</Text>}
                  {companyData.city && (
                    <Text>
                      {companyData.city}
                      {companyData.state && `, ${companyData.state}`}
                      {companyData.zip_code && ` ${companyData.zip_code}`}
                    </Text>
                  )}
                  {companyData.country && <Text>{companyData.country}</Text>}
                </View>
              )}
              {customization.show_contact_info !== false && (
                <View style={styles.companyDetails}>
                  {companyData.email && <Text>{companyData.email}</Text>}
                  {companyData.phone && <Text>{companyData.phone}</Text>}
                  {customization.show_website !== false && companyData.website && (
                    <Text>{companyData.website}</Text>
                  )}
                </View>
              )}
            </View>
          </View>

          {/* Invoice Title */}
          <Text style={styles.invoiceTitle}>INVOICE</Text>
          <Text style={styles.invoiceNumber}>#{invoiceData.invoice_number}</Text>
        </View>

        {/* Bill To & Dates */}
        <View style={styles.detailsRow}>
          {/* Bill To */}
          <View style={styles.detailsColumn}>
            <Text style={styles.sectionTitle}>Bill To</Text>
            <Text style={[styles.detailsText, { fontWeight: 'bold', marginBottom: 5 }]}>
              {invoiceData.customer_name}
            </Text>
            <View style={styles.detailsText}>
              {invoiceData.customer_address && <Text>{invoiceData.customer_address}</Text>}
              {invoiceData.customer_city && (
                <Text>
                  {invoiceData.customer_city}
                  {invoiceData.customer_state && `, ${invoiceData.customer_state}`}
                  {invoiceData.customer_zip_code && ` ${invoiceData.customer_zip_code}`}
                </Text>
              )}
              {invoiceData.customer_country && <Text>{invoiceData.customer_country}</Text>}
              {invoiceData.customer_email && <Text>{invoiceData.customer_email}</Text>}
              {invoiceData.customer_phone && <Text>{invoiceData.customer_phone}</Text>}
            </View>
          </View>

          {/* Invoice Details */}
          <View style={styles.detailsColumn}>
            <View style={{ marginBottom: 10 }}>
              <Text style={styles.detailsLabel}>Issue Date</Text>
              <Text style={styles.detailsText}>{formatDate(invoiceData.issue_date)}</Text>
            </View>
            <View style={{ marginBottom: 10 }}>
              <Text style={styles.detailsLabel}>Due Date</Text>
              <Text style={styles.detailsText}>{formatDate(invoiceData.due_date)}</Text>
            </View>
            {invoiceData.status && (
              <View>
                <Text style={styles.detailsLabel}>Status</Text>
                <Text style={styles.detailsText}>{invoiceData.status}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Items Table */}
        <View style={styles.table}>
          {/* Table Header */}
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, styles.tableColDescription]}>
              Description
            </Text>
            <Text style={[styles.tableHeaderText, styles.tableColQuantity]}>
              Qty
            </Text>
            <Text style={[styles.tableHeaderText, styles.tableColRate]}>
              Rate
            </Text>
            <Text style={[styles.tableHeaderText, styles.tableColAmount]}>
              Amount
            </Text>
          </View>

          {/* Table Rows */}
          {invoiceData.items?.map((item, index) => (
            <View key={index} style={styles.tableRow}>
              <Text style={[styles.tableCellText, styles.tableColDescription]}>
                {item.description}
              </Text>
              <Text style={[styles.tableCellText, styles.tableColQuantity]}>
                {item.quantity}
              </Text>
              <Text style={[styles.tableCellText, styles.tableColRate]}>
                {formatCurrency(item.rate)}
              </Text>
              <Text style={[styles.tableCellText, styles.tableColAmount]}>
                {formatCurrency(item.quantity * item.rate)}
              </Text>
            </View>
          ))}
        </View>

        {/* Totals */}
        <View style={styles.totalsSection}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>{formatCurrency(subtotal)}</Text>
          </View>
          
          {taxAmount > 0 && (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>
                Tax ({invoiceData.tax_rate}%)
              </Text>
              <Text style={styles.totalValue}>{formatCurrency(taxAmount)}</Text>
            </View>
          )}
          
          <View style={styles.grandTotalRow}>
            <Text style={styles.grandTotalLabel}>Total</Text>
            <Text style={styles.grandTotalValue}>{formatCurrency(total)}</Text>
          </View>
        </View>

        {/* Notes */}
        {customization.show_notes !== false && invoiceData.notes && (
          <View style={styles.notes}>
            <Text style={styles.notesTitle}>Notes</Text>
            <Text style={styles.notesText}>{invoiceData.notes}</Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Thank you for your business!
          </Text>
          {companyData.website && (
            <Text style={styles.footerText}>{companyData.website}</Text>
          )}
        </View>
      </Page>
    </Document>
  );
};

export default InvoicePDFDocument;

