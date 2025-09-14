# PDF Template Customization System

A comprehensive template customization and branding system for PDF invoices with real-time preview, customization controls, and template management.

## 🎯 **Overview**

The Template Customization System allows users to:
- Choose from built-in professional templates (Modern, Classic, Minimal)
- Customize colors, fonts, logos, and layout options
- Generate real-time previews of customized templates
- Save custom templates for future use
- Manage company branding and profile information

## 🏗️ **Architecture**

### **Backend Components**

#### **Models**
- **CompanyProfile**: Stores company information, branding, and invoice settings
- **InvoiceTemplate**: Manages template definitions and customization options

#### **Services**
- **TemplateCustomizationService**: Handles template customization and preview generation
- **InvoiceTemplateService**: Manages template operations and data

#### **API Routes**
- **`/api/company/*`**: Company profile and branding management
- **`/api/templates/*`**: Template customization and management

### **Frontend Components**

#### **Core Components**
- **TemplateSelector**: Grid-based template selection with categories
- **CustomizationPanel**: Comprehensive customization controls
- **PDFPreviewModal**: Full-screen preview with zoom and export options

#### **Custom Hook**
- **useTemplateCustomization**: Manages template state and operations

## 🎨 **Template Categories**

### **1. Modern Template**
- **Design**: Clean, contemporary with gradient headers
- **Best For**: Tech companies, creative agencies, modern businesses
- **Features**: Blue/gray color scheme, Inter font, rounded corners

### **2. Classic Template**
- **Design**: Traditional business layout with formal styling
- **Best For**: Law firms, accounting firms, traditional businesses
- **Features**: Black/white with accent colors, Roboto font, structured layout

### **3. Minimal Template**
- **Design**: Ultra-clean with maximum white space
- **Best For**: Design-focused businesses, minimalist brands
- **Features**: Monochromatic scheme, Open Sans font, content-focused

### **4. Custom Templates**
- **Design**: User-created variations of base templates
- **Features**: Personalized branding, saved configurations, reusable

## ⚙️ **Customization Options**

### **Colors**
- **Primary Color**: Used for headers, accents, and primary elements
- **Secondary Color**: Used for borders, subtle elements, and secondary text
- **Color Presets**: Quick selection of professional color combinations

### **Typography**
- **Font Family**: Inter, Roboto, Open Sans, Playfair Display
- **Font Size**: Small (12px), Medium (14px), Large (16px)
- **Live Preview**: Real-time font rendering preview

### **Logo & Branding**
- **Logo Position**: Left, Center, Right alignment
- **Logo Size**: Small (60px), Medium (80px), Large (100px)
- **Logo Upload**: PNG, JPG, SVG support up to 2MB
- **Logo Toggle**: Show/hide company logo

### **Layout Options**
- **Tax Number**: Show/hide company tax identification
- **Payment Terms**: Display payment terms and conditions
- **Item Codes**: Show product/service codes in line items
- **Company Address**: Display full company address information

### **Footer Settings**
- **Custom Footer Text**: Personalized footer messages
- **Website Display**: Show/hide company website
- **Contact Information**: Display contact details

### **Watermark**
- **Watermark Text**: Customizable draft text (e.g., "DRAFT", "SAMPLE")
- **Opacity Control**: Adjustable transparency (0-100%)

## 🚀 **Features**

### **Real-time Preview**
- Live template updates as customization changes
- Multiple preview modes (Visual, HTML, CSS)
- Zoom controls (50% - 200%)
- Loading states and error handling

### **Template Management**
- Template search and filtering by category
- Usage statistics and last used tracking
- Default template selection
- Custom template saving and deletion

### **Company Profile Management**
- Complete company information storage
- Brand color management
- Logo upload and management
- Invoice number formatting
- Default settings configuration

### **Responsive Design**
- Mobile-optimized customization panel
- Touch-friendly controls
- Adaptive layout for different screen sizes

## 📱 **User Interface**

### **Template Selection**
- Grid layout with template thumbnails
- Category-based filtering
- Search functionality
- Hover effects and selection indicators

### **Customization Panel**
- Tabbed interface for organization
- Intuitive color pickers
- Font family dropdowns
- Toggle switches for options
- Reset to defaults functionality

### **Preview Modal**
- Full-screen preview experience
- Tabbed view (Preview, HTML, CSS)
- Zoom controls and navigation
- Export options (Download, Email, Print)

## 🔧 **Technical Implementation**

### **Backend Technologies**
- **Node.js/Express**: API server
- **Sequelize**: Database ORM
- **Handlebars**: Template engine
- **Puppeteer**: PDF preview generation
- **Multer**: File upload handling

### **Frontend Technologies**
- **React**: Component framework
- **TypeScript**: Type safety
- **Tailwind CSS**: Styling framework
- **Custom Hooks**: State management

### **Database Schema**
- **CompanyProfiles**: Company information and branding
- **InvoiceTemplates**: Template definitions and metadata
- **Users**: User authentication and ownership

## 📊 **API Endpoints**

### **Company Profile**
```
GET    /api/company/profile          # Get company profile
PUT    /api/company/profile          # Update company profile
POST   /api/company/logo             # Upload company logo
DELETE /api/company/logo             # Delete company logo
```

### **Template Management**
```
GET    /api/templates                # Get all templates
GET    /api/templates/custom         # Get user's custom templates
GET    /api/templates/customization/:id  # Get customization options
POST   /api/templates/customize      # Apply customization
POST   /api/templates/save-custom    # Save custom template
DELETE /api/templates/custom/:id     # Delete custom template
PUT    /api/templates/default/:id    # Set default template
POST   /api/templates/preview        # Generate preview
```

## 🎯 **Usage Examples**

### **Basic Template Customization**
```typescript
// Select a template
selectTemplate('modern');

// Update colors
updateCustomization({
  primaryColor: '#10B981',
  secondaryColor: '#6B7280'
});

// Generate preview
generatePreview();
```

### **Saving Custom Template**
```typescript
// Save as custom template
await saveCustomTemplate('My Green Modern Template');
```

### **Company Profile Update**
```typescript
// Update company branding
await updateCompanyProfile({
  primaryColor: '#8B5CF6',
  fontFamily: 'Playfair Display'
});
```

## 🔒 **Security & Validation**

### **File Upload Security**
- File type validation (PNG, JPG, SVG only)
- File size limits (2MB maximum)
- Secure file storage with unique naming
- User ownership validation

### **Data Validation**
- Color format validation (hex codes)
- Font family validation (predefined options)
- Required field validation
- User authentication for all operations

### **Access Control**
- User-specific template ownership
- Company profile isolation
- Authentication middleware protection
- CSRF protection

## 🧪 **Testing**

### **Backend Testing**
- Unit tests for services
- API endpoint testing
- Database migration testing
- Error handling validation

### **Frontend Testing**
- Component rendering tests
- User interaction testing
- State management validation
- Responsive design testing

## 🚀 **Deployment**

### **Requirements**
- Node.js 16+
- PostgreSQL 12+
- Redis (for sessions)
- File storage for logos

### **Environment Variables**
```bash
DB_HOST=localhost
DB_PORT=5432
DB_NAME=invo_db
DB_USER=invo_user
DB_PASSWORD=secure_password
SESSION_SECRET=your-session-secret
CORS_ORIGIN=http://localhost:3000
```

### **Database Setup**
```bash
# Run migrations
npm run migrate

# Seed initial data
npm run seed
```

## 📈 **Performance Considerations**

### **Template Caching**
- Compiled template caching
- Preview image caching
- Database query optimization
- Static asset optimization

### **Scalability**
- Database indexing for queries
- File storage optimization
- API response caching
- Background job processing

## 🔮 **Future Enhancements**

### **Planned Features**
- Template versioning and history
- Bulk template operations
- Advanced layout customization
- Template sharing and marketplace
- AI-powered template suggestions

### **Integration Opportunities**
- Design tool integrations (Figma, Sketch)
- Brand asset management systems
- Marketing automation platforms
- E-commerce platform connectors

## 📚 **Documentation**

### **Related Documentation**
- [Invoice Template System](./TEMPLATE_SYSTEM_README.md)
- [PDF Generation System](./PDF_GENERATION_SYSTEM_README.md)
- [API Reference](./API_REFERENCE.md)
- [Database Schema](./DATABASE_SCHEMA_README.md)

### **Support & Resources**
- Component library documentation
- API endpoint examples
- Troubleshooting guide
- Best practices guide

---

**Last Updated**: January 2024  
**Version**: 1.0.0  
**Maintainer**: Invo Development Team
