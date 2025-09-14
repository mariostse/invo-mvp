import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

// Interface for User attributes
export interface UserAttributes {
  id: number;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  emailVerified: boolean;
  verificationToken?: string;
  resetToken?: string;
  resetTokenExpires?: Date;
  
  // Business Information
  companyName?: string;
  phone?: string;
  website?: string;
  taxNumber?: string;
  
  // Business Address
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  
  // Business Settings
  defaultCurrency: string;
  defaultPaymentTerms: number;
  timezone: string;
  language: string;
  
  // Account Settings
  status: 'active' | 'inactive' | 'suspended';
  role: 'admin' | 'user' | 'viewer';
  lastLoginAt?: Date;
  
  // Google OAuth
  googleId?: string;
  googleEmail?: string;
  googleName?: string;
  googlePicture?: string;
  googleRefreshToken?: string;
  
  // Token management
  refreshToken?: string;
  
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

// Interface for User creation (omitting auto-generated fields)
export interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'createdAt' | 'updatedAt' | 'emailVerified' | 'status' | 'role' | 'defaultCurrency' | 'defaultPaymentTerms' | 'timezone' | 'language'> {}

class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public id!: number;
  public email!: string;
  public password!: string;
  public firstName!: string;
  public lastName!: string;
  public emailVerified!: boolean;
  public verificationToken?: string;
  public resetToken?: string;
  public resetTokenExpires?: Date;
  
  // Business Information
  public companyName?: string;
  public phone?: string;
  public website?: string;
  public taxNumber?: string;
  
  // Business Address
  public addressLine1?: string;
  public addressLine2?: string;
  public city?: string;
  public state?: string;
  public postalCode?: string;
  public country?: string;
  
  // Business Settings
  public defaultCurrency!: string;
  public defaultPaymentTerms!: number;
  public timezone!: string;
  public language!: string;
  
  // Account Settings
  public status!: 'active' | 'inactive' | 'suspended';
  public role!: 'admin' | 'user' | 'viewer';
  public lastLoginAt?: Date;
  
  // Google OAuth
  public googleId?: string;
  public googleEmail?: string;
  public googleName?: string;
  public googlePicture?: string;
  public googleRefreshToken?: string;
  
  // Token management
  public refreshToken?: string;
  
  // Timestamps
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
  public deletedAt?: Date;
}

export const initUserModel = (sequelize: Sequelize): typeof User => {
  User.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
        notEmpty: true
      }
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [6, 255]
      }
    },
    firstName: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 255]
      }
    },
    lastName: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 255]
      }
    },
    emailVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    verificationToken: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    resetToken: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    resetTokenExpires: {
      type: DataTypes.DATE,
      allowNull: true
    },
    
    // Business Information
    companyName: {
      type: DataTypes.STRING(255),
      allowNull: true,
      validate: {
        len: [0, 255]
      }
    },
    phone: {
      type: DataTypes.STRING(50),
      allowNull: true,
      validate: {
        len: [0, 50]
      }
    },
    website: {
      type: DataTypes.STRING(255),
      allowNull: true,
      validate: {
        isUrl: true,
        len: [0, 255]
      }
    },
    taxNumber: {
      type: DataTypes.STRING(100),
      allowNull: true,
      validate: {
        len: [0, 100]
      }
    },
    
    // Business Address
    addressLine1: {
      type: DataTypes.STRING(255),
      allowNull: true,
      validate: {
        len: [0, 255]
      }
    },
    addressLine2: {
      type: DataTypes.STRING(255),
      allowNull: true,
      validate: {
        len: [0, 255]
      }
    },
    city: {
      type: DataTypes.STRING(100),
      allowNull: true,
      validate: {
        len: [0, 100]
      }
    },
    state: {
      type: DataTypes.STRING(100),
      allowNull: true,
      validate: {
        len: [0, 100]
      }
    },
    postalCode: {
      type: DataTypes.STRING(20),
      allowNull: true,
      validate: {
        len: [0, 20]
      }
    },
    country: {
      type: DataTypes.STRING(100),
      allowNull: true,
      validate: {
        len: [0, 100]
      }
    },
    
    // Business Settings
    defaultCurrency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: 'USD',
      validate: {
        isIn: [['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CHF', 'CNY']]
      }
    },
    defaultPaymentTerms: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 30,
      validate: {
        min: 0,
        max: 365
      }
    },
    timezone: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'UTC',
      validate: {
        len: [1, 50]
      }
    },
    language: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: 'en',
      validate: {
        isIn: [['en', 'es', 'fr', 'de', 'it', 'pt', 'ja', 'zh']]
      }
    },
    
    // Account Settings
    status: {
      type: DataTypes.ENUM('active', 'inactive', 'suspended'),
      allowNull: false,
      defaultValue: 'active',
      validate: {
        isIn: [['active', 'inactive', 'suspended']]
      }
    },
    role: {
      type: DataTypes.ENUM('admin', 'user', 'viewer'),
      allowNull: false,
      defaultValue: 'user',
      validate: {
        isIn: [['admin', 'user', 'viewer']]
      }
    },
    lastLoginAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    
    // Google OAuth fields
    googleId: {
      type: DataTypes.STRING(255),
      allowNull: true,
      unique: true,
      validate: {
        len: [0, 255]
      }
    },
    googleEmail: {
      type: DataTypes.STRING(255),
      allowNull: true,
      validate: {
        isEmail: true,
        len: [0, 255]
      }
    },
    googleName: {
      type: DataTypes.STRING(255),
      allowNull: true,
      validate: {
        len: [0, 255]
      }
    },
    googlePicture: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    googleRefreshToken: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    refreshToken: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'users',
    timestamps: true,
    paranoid: true, // Enables soft deletes
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['email']
      },
      {
        fields: ['status']
      },
      {
        fields: ['role']
      },
      {
        fields: ['company_name']
      }
    ]
  });

  return User;
};

export default User;
