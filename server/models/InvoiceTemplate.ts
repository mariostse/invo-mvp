import { Model, DataTypes, Sequelize } from 'sequelize';
import sequelize from '../config/sequelize';

export interface InvoiceTemplateAttributes {
  id: number;
  userId: number;
  name: string;
  description: string;
  category: 'modern' | 'classic' | 'minimal' | 'custom';
  
  // Template Files
  htmlTemplate: string;
  cssStyles: string;
  previewImage?: string;
  
  // Customization
  isCustomizable: boolean;
  isDefault: boolean;
  
  // Usage Stats
  usageCount: number;
  lastUsed?: Date;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface InvoiceTemplateCreationAttributes extends Omit<InvoiceTemplateAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class InvoiceTemplate extends Model<InvoiceTemplateAttributes, InvoiceTemplateCreationAttributes> implements InvoiceTemplateAttributes {
  public id!: number;
  public userId!: number;
  public name!: string;
  public description!: string;
  public category!: 'modern' | 'classic' | 'minimal' | 'custom';
  public htmlTemplate!: string;
  public cssStyles!: string;
  public previewImage?: string;
  public isCustomizable!: boolean;
  public isDefault!: boolean;
  public usageCount!: number;
  public lastUsed?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

InvoiceTemplate.init(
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
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    category: {
      type: DataTypes.ENUM('modern', 'classic', 'minimal', 'custom'),
      allowNull: false,
      defaultValue: 'modern',
    },
    htmlTemplate: {
      type: DataTypes.TEXT('long'),
      allowNull: false,
    },
    cssStyles: {
      type: DataTypes.TEXT('long'),
      allowNull: false,
    },
    previewImage: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    isCustomizable: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    isDefault: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    usageCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    lastUsed: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'InvoiceTemplates',
    timestamps: true,
    indexes: [
      {
        fields: ['userId'],
      },
      {
        fields: ['category'],
      },
      {
        fields: ['isDefault'],
      },
    ],
  }
);

export default InvoiceTemplate;
