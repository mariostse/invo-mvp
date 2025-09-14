import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

// Interface for InvoiceItem attributes
export interface InvoiceItemAttributes {
  id: number;
  invoiceId: number;
  
  description: string;
  itemCode?: string;
  quantity: number;
  unitPrice: number;
  
  discountPercentage: number;
  discountAmount: number;
  taxPercentage: number;
  taxAmount: number;
  lineTotal: number;
  
  sortOrder: number;
  
  createdAt: Date;
  updatedAt: Date;
}

// Interface for InvoiceItem creation (omitting auto-generated fields)
export interface InvoiceItemCreationAttributes extends Optional<InvoiceItemAttributes, 'id' | 'createdAt' | 'updatedAt' | 'discountPercentage' | 'discountAmount' | 'taxPercentage' | 'taxAmount' | 'lineTotal'> {}

class InvoiceItem extends Model<InvoiceItemAttributes, InvoiceItemCreationAttributes> implements InvoiceItemAttributes {
  public id!: number;
  public invoiceId!: number;
  
  public description!: string;
  public itemCode?: string;
  public quantity!: number;
  public unitPrice!: number;
  
  public discountPercentage!: number;
  public discountAmount!: number;
  public taxPercentage!: number;
  public taxAmount!: number;
  public lineTotal!: number;
  
  public sortOrder!: number;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export const initInvoiceItemModel = (sequelize: Sequelize): typeof InvoiceItem => {
  InvoiceItem.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    invoiceId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'invoices',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    },
    
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    itemCode: {
      type: DataTypes.STRING(100),
      allowNull: true,
      validate: {
        len: [0, 100]
      }
    },
    quantity: {
      type: DataTypes.DECIMAL(10, 3),
      allowNull: false,
      defaultValue: 1.000,
      validate: {
        min: 0.001
      }
    },
    unitPrice: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00,
      validate: {
        min: 0
      }
    },
    
    discountPercentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0.00,
      validate: {
        min: 0,
        max: 100
      }
    },
    discountAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00,
      validate: {
        min: 0
      }
    },
    taxPercentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0.00,
      validate: {
        min: 0,
        max: 100
      }
    },
    taxAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00,
      validate: {
        min: 0
      }
    },
    lineTotal: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00,
      validate: {
        min: 0
      }
    },
    
    sortOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0
      }
    }
  }, {
    sequelize,
    tableName: 'invoice_items',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['invoice_id']
      },
      {
        fields: ['item_code']
      },
      {
        fields: ['sort_order']
      }
    ]
  });

  return InvoiceItem;
};

export default InvoiceItem;
