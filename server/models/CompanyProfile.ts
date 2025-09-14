import { Model, DataTypes, Sequelize } from 'sequelize';
import sequelize from '../config/sequelize';

export interface CompanyProfileAttributes {
  id: number;
  userId: number;
  
  // Company Information
  name: string;
  email: string;
  phone?: string;
  website?: string;
  taxNumber?: string;
  
  // Address
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  
  // Branding
  logoUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  
  // Invoice Settings
  defaultCurrency: string;
  defaultPaymentTerms: number;
  invoiceNumberFormat: string;
  nextInvoiceNumber: number;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface CompanyProfileCreationAttributes extends Omit<CompanyProfileAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class CompanyProfile extends Model<CompanyProfileAttributes, CompanyProfileCreationAttributes> implements CompanyProfileAttributes {
  public id!: number;
  public userId!: number;
  public name!: string;
  public email!: string;
  public phone?: string;
  public website?: string;
  public taxNumber?: string;
  public addressLine1!: string;
  public addressLine2?: string;
  public city!: string;
  public state!: string;
  public postalCode!: string;
  public country!: string;
  public logoUrl?: string;
  public primaryColor!: string;
  public secondaryColor!: string;
  public fontFamily!: string;
  public defaultCurrency!: string;
  public defaultPaymentTerms!: number;
  public invoiceNumberFormat!: string;
  public nextInvoiceNumber!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

CompanyProfile.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id',
      },
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isEmail: true,
      },
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    website: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        isUrl: true,
      },
    },
    taxNumber: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    addressLine1: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    addressLine2: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    city: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    state: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    postalCode: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    country: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    logoUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    primaryColor: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: '#3B82F6',
      validate: {
        is: /^#[0-9A-F]{6}$/i,
      },
    },
    secondaryColor: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: '#6B7280',
      validate: {
        is: /^#[0-9A-F]{6}$/i,
      },
    },
    fontFamily: {
      type: DataTypes.ENUM('Inter', 'Roboto', 'Open Sans', 'Playfair Display'),
      allowNull: false,
      defaultValue: 'Inter',
    },
    defaultCurrency: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'USD',
    },
    defaultPaymentTerms: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 30,
    },
    invoiceNumberFormat: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'INV-{YYYY}-{NNNN}',
    },
    nextInvoiceNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
  },
  {
    sequelize,
    tableName: 'CompanyProfiles',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['userId'],
      },
    ],
  }
);

export default CompanyProfile;
