import { EmailAnalytics, EmailAnalyticsAttributes } from '../models/EmailAnalytics';
import { EmailDelivery } from '../models/EmailDelivery';
import { Invoice } from '../models/Invoice';
import { Customer } from '../models/Customer';
import { User } from '../models/User';
import { Op, fn, col, literal, where } from 'sequelize';
import { createHash } from 'crypto';

// Types for tracking and analytics
export interface TrackingMetadata {
  userAgent?: string;
  ipAddress?: string;
  timestamp: Date;
  deviceType?: 'desktop' | 'mobile' | 'tablet';
  emailClient?: string;
  operatingSystem?: string;
  location?: string;
  referrer?: string;
}

export interface ConversionData {
  paymentInitiatedAt?: Date;
  paymentCompletedAt?: Date;
  conversionValue?: number;
  conversionType: 'payment' | 'signup' | 'download' | 'other';
}

export interface AnalyticsFilters {
  userId: number;
  dateRange?: {
    start: Date;
    end: Date;
  };
  templateId?: number;
  customerId?: number;
  deviceType?: string;
  emailClient?: string;
}

export interface EmailMetrics {
  totalSent: number;
  totalDelivered: number;
  totalOpened: number;
  totalClicked: number;
  totalConverted: number;
  
  deliveryRate: number;
  openRate: number;
  clickRate: number;
  conversionRate: number;
  
  averageTimeToOpen: number; // minutes
  averageTimeToClick: number; // minutes
  averageTimeSpent: number; // seconds
  
  totalRevenue: number;
  averageOrderValue: number;
  
  // Device breakdown
  deviceBreakdown: {
    desktop: { count: number; rate: number };
    mobile: { count: number; rate: number };
    tablet: { count: number; rate: number };
  };
  
  // Email client breakdown
  clientBreakdown: Array<{
    client: string;
    count: number;
    rate: number;
  }>;
  
  // Geographic breakdown
  locationBreakdown: Array<{
    location: string;
    count: number;
    rate: number;
  }>;
}

export interface CustomerEngagement {
  customerId: number;
  customerName: string;
  totalEmails: number;
  totalOpens: number;
  totalClicks: number;
  totalConversions: number;
  
  openRate: number;
  clickRate: number;
  conversionRate: number;
  
  lastEngagement: Date;
  averageTimeToEngage: number; // minutes
  
  engagementLevel: 'high' | 'medium' | 'low' | 'none';
  preferredDevice: string;
  preferredTime: string;
}

export interface TemplatePerformance {
  templateId: number;
  templateName: string;
  templateType: string;
  
  totalSent: number;
  totalOpens: number;
  totalClicks: number;
  totalConversions: number;
  
  openRate: number;
  clickRate: number;
  conversionRate: number;
  
  averageTimeToOpen: number;
  averageTimeToClick: number;
  averageTimeSpent: number;
  
  totalRevenue: number;
  revenuePerEmail: number;
  
  lastUsed: Date;
  usageFrequency: number; // emails per month
}

export interface EngagementReport {
  summary: {
    totalEmails: number;
    totalRevenue: number;
    averageEngagementRate: number;
    topPerformingTemplate: string;
    mostEngagedCustomer: string;
  };
  
  trends: {
    daily: Array<{ date: string; sent: number; opened: number; clicked: number }>;
    weekly: Array<{ week: string; sent: number; opened: number; clicked: number }>;
    monthly: Array<{ month: string; sent: number; opened: number; clicked: number }>;
  };
  
  topPerformers: {
    templates: TemplatePerformance[];
    customers: CustomerEngagement[];
  };
  
  insights: Array<{
    type: 'trend' | 'anomaly' | 'opportunity';
    message: string;
    impact: 'high' | 'medium' | 'low';
  }>;
}

export class EmailTrackingService {
  // Tracking pixel generation
  static generateTrackingPixel(emailDeliveryId: number): string {
    const trackingUrl = `${process.env.APP_URL || 'http://localhost:3000'}/track/open/${emailDeliveryId}`;
    return `<img src="${trackingUrl}" alt="" width="1" height="1" style="display:none;" />`;
  }

  // Generate click tracking URL
  static generateClickTrackingUrl(originalUrl: string, emailDeliveryId: number): string {
    const trackingUrl = `${process.env.APP_URL || 'http://localhost:3000'}/track/click/${emailDeliveryId}`;
    const encodedUrl = encodeURIComponent(originalUrl);
    return `${trackingUrl}?url=${encodedUrl}`;
  }

  // Record email open event
  static async recordEmailOpen(emailDeliveryId: number, metadata: TrackingMetadata): Promise<void> {
    try {
      const analytics = await EmailAnalytics.findOne({
        where: { emailDeliveryId }
      });

      if (!analytics) {
        console.warn(`No analytics record found for email delivery ${emailDeliveryId}`);
        return;
      }

      const updateData: Partial<EmailAnalyticsAttributes> = {
        openCount: (analytics.openCount || 0) + 1,
        lastOpenedAt: metadata.timestamp,
        userAgent: metadata.userAgent,
        ipAddress: metadata.ipAddress,
        deviceType: metadata.deviceType,
        emailClient: metadata.emailClient,
        operatingSystem: metadata.operatingSystem,
        location: metadata.location,
      };

      // Set first open time if this is the first open
      if (!analytics.firstOpenedAt) {
        updateData.firstOpenedAt = metadata.timestamp;
        
        // Calculate time to first open
        const sentTime = new Date(analytics.sentAt);
        const openTime = new Date(metadata.timestamp);
        const timeDiff = Math.round((openTime.getTime() - sentTime.getTime()) / (1000 * 60)); // minutes
        updateData.timeToFirstOpen = timeDiff;
      }

      await analytics.update(updateData);

      // Update email delivery status
      await EmailDelivery.update(
        { status: 'opened', openedAt: metadata.timestamp },
        { where: { id: emailDeliveryId } }
      );

    } catch (error) {
      console.error('Error recording email open:', error);
      throw new Error('Failed to record email open event');
    }
  }

  // Record link click event
  static async recordLinkClick(emailDeliveryId: number, url: string, metadata: TrackingMetadata): Promise<void> {
    try {
      const analytics = await EmailAnalytics.findOne({
        where: { emailDeliveryId }
      });

      if (!analytics) {
        console.warn(`No analytics record found for email delivery ${emailDeliveryId}`);
        return;
      }

      const updateData: Partial<EmailAnalyticsAttributes> = {
        clickCount: (analytics.clickCount || 0) + 1,
        lastClickedAt: metadata.timestamp,
        userAgent: metadata.userAgent,
        ipAddress: metadata.ipAddress,
        deviceType: metadata.deviceType,
        emailClient: metadata.emailClient,
        operatingSystem: metadata.operatingSystem,
        location: metadata.location,
      };

      // Set first click time if this is the first click
      if (!analytics.firstClickedAt) {
        updateData.firstClickedAt = metadata.timestamp;
        
        // Calculate time to first click
        const sentTime = new Date(analytics.sentAt);
        const clickTime = new Date(metadata.timestamp);
        const timeDiff = Math.round((clickTime.getTime() - sentTime.getTime()) / (1000 * 60)); // minutes
        updateData.timeToFirstClick = timeDiff;
      }

      await analytics.update(updateData);

      // Update email delivery status
      await EmailDelivery.update(
        { status: 'clicked', clickedAt: metadata.timestamp },
        { where: { id: emailDeliveryId } }
      );

    } catch (error) {
      console.error('Error recording link click:', error);
      throw new Error('Failed to record link click event');
    }
  }

  // Record conversion event
  static async recordConversion(emailDeliveryId: number, conversionData: ConversionData): Promise<void> {
    try {
      const analytics = await EmailAnalytics.findOne({
        where: { emailDeliveryId }
      });

      if (!analytics) {
        console.warn(`No analytics record found for email delivery ${emailDeliveryId}`);
        return;
      }

      const updateData: Partial<EmailAnalyticsAttributes> = {
        paymentInitiatedAt: conversionData.paymentInitiatedAt,
        paymentCompletedAt: conversionData.paymentCompletedAt,
        conversionValue: conversionData.conversionValue,
      };

      await analytics.update(updateData);

      // Update email delivery status
      await EmailDelivery.update(
        { status: 'converted', convertedAt: new Date() },
        { where: { id: emailDeliveryId } }
      );

    } catch (error) {
      console.error('Error recording conversion:', error);
      throw new Error('Failed to record conversion event');
    }
  }

  // Calculate email metrics
  static async calculateEmailMetrics(filters: AnalyticsFilters): Promise<EmailMetrics> {
    try {
      const whereClause: any = { userId: filters.userId };
      
      if (filters.dateRange) {
        whereClause.sentAt = {
          [Op.between]: [filters.dateRange.start, filters.dateRange.end]
        };
      }
      
      if (filters.templateId) {
        whereClause.templateId = filters.templateId;
      }
      
      if (filters.customerId) {
        whereClause.customerId = filters.customerId;
      }

      // Get basic metrics
      const basicMetrics = await EmailAnalytics.findOne({
        where: whereClause,
        attributes: [
          [fn('COUNT', col('id')), 'totalSent'],
          [fn('SUM', col('openCount')), 'totalOpens'],
          [fn('SUM', col('clickCount')), 'totalClicks'],
          [fn('SUM', col('conversionValue')), 'totalRevenue'],
          [fn('AVG', col('timeToFirstOpen')), 'avgTimeToOpen'],
          [fn('AVG', col('timeToFirstClick')), 'avgTimeToClick'],
          [fn('AVG', col('totalTimeSpent')), 'avgTimeSpent'],
        ],
        raw: true
      });

      // Get device breakdown
      const deviceBreakdown = await EmailAnalytics.findAll({
        where: whereClause,
        attributes: [
          'deviceType',
          [fn('COUNT', col('id')), 'count'],
          [fn('AVG', col('openCount')), 'avgOpens']
        ],
        group: ['deviceType'],
        raw: true
      });

      // Get email client breakdown
      const clientBreakdown = await EmailAnalytics.findAll({
        where: whereClause,
        attributes: [
          'emailClient',
          [fn('COUNT', col('id')), 'count'],
          [fn('AVG', col('openCount')), 'avgOpens']
        ],
        group: ['emailClient'],
        order: [[fn('COUNT', col('id')), 'DESC']],
        limit: 10,
        raw: true
      });

      // Get location breakdown
      const locationBreakdown = await EmailAnalytics.findAll({
        where: whereClause,
        attributes: [
          'location',
          [fn('COUNT', col('id')), 'count'],
          [fn('AVG', col('openCount')), 'avgOpens']
        ],
        group: ['location'],
        order: [[fn('COUNT', col('id')), 'DESC']],
        limit: 10,
        raw: true
      });

      const totalSent = parseInt(basicMetrics?.totalSent as string) || 0;
      const totalOpens = parseInt(basicMetrics?.totalOpens as string) || 0;
      const totalClicks = parseInt(basicMetrics?.totalClicks as string) || 0;
      const totalRevenue = parseFloat(basicMetrics?.totalRevenue as string) || 0;

      return {
        totalSent,
        totalDelivered: totalSent, // Assuming all sent emails are delivered
        totalOpened: totalOpens,
        totalClicked: totalClicks,
        totalConverted: 0, // TODO: Implement conversion counting
        
        deliveryRate: totalSent > 0 ? 100 : 0,
        openRate: totalSent > 0 ? (totalOpens / totalSent) * 100 : 0,
        clickRate: totalSent > 0 ? (totalClicks / totalSent) * 100 : 0,
        conversionRate: totalSent > 0 ? 0 : 0, // TODO: Implement conversion rate
        
        averageTimeToOpen: parseFloat(basicMetrics?.avgTimeToOpen as string) || 0,
        averageTimeToClick: parseFloat(basicMetrics?.avgTimeToClick as string) || 0,
        averageTimeSpent: parseFloat(basicMetrics?.avgTimeSpent as string) || 0,
        
        totalRevenue,
        averageOrderValue: totalRevenue > 0 ? totalRevenue : 0,
        
        deviceBreakdown: {
          desktop: { count: 0, rate: 0 },
          mobile: { count: 0, rate: 0 },
          tablet: { count: 0, rate: 0 }
        },
        
        clientBreakdown: clientBreakdown.map(item => ({
          client: item.emailClient || 'Unknown',
          count: parseInt(item.count as string),
          rate: totalSent > 0 ? (parseInt(item.count as string) / totalSent) * 100 : 0
        })),
        
        locationBreakdown: locationBreakdown.map(item => ({
          location: item.location || 'Unknown',
          count: parseInt(item.count as string),
          rate: totalSent > 0 ? (parseInt(item.count as string) / totalSent) * 100 : 0
        }))
      };

    } catch (error) {
      console.error('Error calculating email metrics:', error);
      throw new Error('Failed to calculate email metrics');
    }
  }

  // Get customer engagement data
  static async getCustomerEngagement(customerId: number): Promise<CustomerEngagement> {
    try {
      const analytics = await EmailAnalytics.findAll({
        where: { customerId },
        include: [
          { model: Customer, as: 'customer', attributes: ['name'] }
        ]
      });

      if (analytics.length === 0) {
        throw new Error('No analytics data found for customer');
      }

      const totalEmails = analytics.length;
      const totalOpens = analytics.reduce((sum, a) => sum + (a.openCount || 0), 0);
      const totalClicks = analytics.reduce((sum, a) => sum + (a.clickCount || 0), 0);
      const totalConversions = analytics.filter(a => a.conversionValue && a.conversionValue > 0).length;

      const openRate = totalEmails > 0 ? (totalOpens / totalEmails) * 100 : 0;
      const clickRate = totalEmails > 0 ? (totalClicks / totalEmails) * 100 : 0;
      const conversionRate = totalEmails > 0 ? (totalConversions / totalEmails) * 100 : 0;

      // Determine engagement level
      let engagementLevel: 'high' | 'medium' | 'low' | 'none';
      if (openRate >= 50 && clickRate >= 20) engagementLevel = 'high';
      else if (openRate >= 30 && clickRate >= 10) engagementLevel = 'medium';
      else if (openRate >= 10) engagementLevel = 'low';
      else engagementLevel = 'none';

      // Get preferred device
      const deviceCounts = analytics.reduce((acc, a) => {
        if (a.deviceType) {
          acc[a.deviceType] = (acc[a.deviceType] || 0) + 1;
        }
        return acc;
      }, {} as Record<string, number>);

      const preferredDevice = Object.keys(deviceCounts).length > 0 
        ? Object.entries(deviceCounts).sort(([,a], [,b]) => b - a)[0][0]
        : 'unknown';

      return {
        customerId,
        customerName: analytics[0]?.customer?.name || 'Unknown',
        totalEmails,
        totalOpens,
        totalClicks,
        totalConversions,
        openRate,
        clickRate,
        conversionRate,
        lastEngagement: new Date(Math.max(...analytics.map(a => a.lastOpenedAt?.getTime() || 0))),
        averageTimeToEngage: 0, // TODO: Calculate average time to engage
        engagementLevel,
        preferredDevice,
        preferredTime: 'unknown' // TODO: Calculate preferred time
      };

    } catch (error) {
      console.error('Error getting customer engagement:', error);
      throw new Error('Failed to get customer engagement data');
    }
  }

  // Get template performance data
  static async getTemplatePerformance(templateId: number): Promise<TemplatePerformance> {
    try {
      const analytics = await EmailAnalytics.findAll({
        where: { templateId },
        include: [
          { model: EmailDelivery, as: 'emailDelivery', include: [{ model: EmailTemplate, as: 'emailTemplate' }] }
        ]
      });

      if (analytics.length === 0) {
        throw new Error('No analytics data found for template');
      }

      const totalSent = analytics.length;
      const totalOpens = analytics.reduce((sum, a) => sum + (a.openCount || 0), 0);
      const totalClicks = analytics.reduce((sum, a) => sum + (a.clickCount || 0), 0);
      const totalConversions = analytics.filter(a => a.conversionValue && a.conversionValue > 0).length;
      const totalRevenue = analytics.reduce((sum, a) => sum + (a.conversionValue || 0), 0);

      const openRate = totalSent > 0 ? (totalOpens / totalSent) * 100 : 0;
      const clickRate = totalSent > 0 ? (totalClicks / totalSent) * 100 : 0;
      const conversionRate = totalSent > 0 ? (totalConversions / totalSent) * 100 : 0;

      return {
        templateId,
        templateName: analytics[0]?.emailDelivery?.emailTemplate?.name || 'Unknown',
        templateType: analytics[0]?.emailDelivery?.emailTemplate?.type || 'unknown',
        totalSent,
        totalOpens,
        totalClicks,
        totalConversions,
        openRate,
        clickRate,
        conversionRate,
        averageTimeToOpen: 0, // TODO: Calculate average time to open
        averageTimeToClick: 0, // TODO: Calculate average time to click
        averageTimeSpent: 0, // TODO: Calculate average time spent
        totalRevenue,
        revenuePerEmail: totalSent > 0 ? totalRevenue / totalSent : 0,
        lastUsed: new Date(Math.max(...analytics.map(a => a.sentAt.getTime()))),
        usageFrequency: 0 // TODO: Calculate usage frequency
      };

    } catch (error) {
      console.error('Error getting template performance:', error);
      throw new Error('Failed to get template performance data');
    }
  }

  // Generate engagement report
  static async generateEngagementReport(userId: number, dateRange: DateRange): Promise<EngagementReport> {
    try {
      const metrics = await this.calculateEmailMetrics({ userId, dateRange });
      
      // Get top performing templates
      const topTemplates = await EmailAnalytics.findAll({
        where: {
          userId,
          sentAt: { [Op.between]: [dateRange.start, dateRange.end] }
        },
        include: [
          { model: EmailDelivery, as: 'emailDelivery', include: [{ model: EmailTemplate, as: 'emailTemplate' }] }
        ],
        attributes: [
          'templateId',
          [fn('COUNT', col('id')), 'sentCount'],
          [fn('SUM', col('openCount')), 'totalOpens'],
          [fn('SUM', col('clickCount')), 'totalClicks'],
          [fn('SUM', col('conversionValue')), 'totalRevenue']
        ],
        group: ['templateId'],
        order: [[fn('SUM', col('openCount')), 'DESC']],
        limit: 5,
        raw: true
      });

      // Get most engaged customers
      const topCustomers = await EmailAnalytics.findAll({
        where: {
          userId,
          sentAt: { [Op.between]: [dateRange.start, dateRange.end] }
        },
        include: [
          { model: Customer, as: 'customer', attributes: ['name'] }
        ],
        attributes: [
          'customerId',
          [fn('COUNT', col('id')), 'emailCount'],
          [fn('SUM', col('openCount')), 'totalOpens'],
          [fn('SUM', col('clickCount')), 'totalClicks']
        ],
        group: ['customerId'],
        order: [[fn('SUM', col('openCount')), 'DESC']],
        limit: 5,
        raw: true
      });

      // Generate insights
      const insights = [];
      
      if (metrics.openRate < 20) {
        insights.push({
          type: 'opportunity' as const,
          message: 'Low open rates detected. Consider improving subject lines and sender reputation.',
          impact: 'high' as const
        });
      }
      
      if (metrics.clickRate < 5) {
        insights.push({
          type: 'opportunity' as const,
          message: 'Low click rates suggest content or call-to-action improvements needed.',
          impact: 'medium' as const
        });
      }
      
      if (metrics.averageTimeToOpen < 5) {
        insights.push({
          type: 'trend' as const,
          message: 'Fast email opens indicate good subject line effectiveness.',
          impact: 'low' as const
        });
      }

      return {
        summary: {
          totalEmails: metrics.totalSent,
          totalRevenue: metrics.totalRevenue,
          averageEngagementRate: (metrics.openRate + metrics.clickRate) / 2,
          topPerformingTemplate: topTemplates[0]?.emailDelivery?.emailTemplate?.name || 'N/A',
          mostEngagedCustomer: topCustomers[0]?.customer?.name || 'N/A'
        },
        trends: {
          daily: [], // TODO: Implement daily trends
          weekly: [], // TODO: Implement weekly trends
          monthly: [] // TODO: Implement monthly trends
        },
        topPerformers: {
          templates: [], // TODO: Convert to TemplatePerformance objects
          customers: [] // TODO: Convert to CustomerEngagement objects
        },
        insights
      };

    } catch (error) {
      console.error('Error generating engagement report:', error);
      throw new Error('Failed to generate engagement report');
    }
  }

  // Create analytics record for new email
  static async createAnalyticsRecord(emailDeliveryId: number, invoiceId: number, customerId: number, userId: number): Promise<EmailAnalytics> {
    try {
      const analytics = await EmailAnalytics.create({
        emailDeliveryId,
        invoiceId,
        customerId,
        userId,
        sentAt: new Date(),
        openCount: 0,
        clickCount: 0,
        uniqueClickCount: 0
      });

      return analytics;
    } catch (error) {
      console.error('Error creating analytics record:', error);
      throw new Error('Failed to create analytics record');
    }
  }

  // Update delivery status
  static async updateDeliveryStatus(emailDeliveryId: number, status: string, timestamp?: Date): Promise<void> {
    try {
      const analytics = await EmailAnalytics.findOne({
        where: { emailDeliveryId }
      });

      if (!analytics) {
        console.warn(`No analytics record found for email delivery ${emailDeliveryId}`);
        return;
      }

      const updateData: Partial<EmailAnalyticsAttributes> = {};
      
      if (status === 'delivered') {
        updateData.deliveredAt = timestamp || new Date();
      }

      await analytics.update(updateData);

    } catch (error) {
      console.error('Error updating delivery status:', error);
      throw new Error('Failed to update delivery status');
    }
  }
}
