import express from 'express';
import { EmailTrackingService } from '../services/EmailTrackingService';
import { EmailAnalytics } from '../models/EmailAnalytics';
import { EmailDelivery } from '../models/EmailDelivery';
import { EmailTemplate } from '../models/EmailTemplate';
import { Customer } from '../models/Customer';
import { User } from '../models/User';
import { authenticateToken } from '../middleware/auth';
import { Op, fn, col, literal, where } from 'sequelize';

const router = express.Router();

// GET /api/analytics/email/dashboard - Main dashboard metrics
router.get('/email/dashboard', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const { startDate, endDate, templateId, customerId } = req.query;

    // Parse date range
    let dateRange;
    if (startDate && endDate) {
      dateRange = {
        start: new Date(startDate as string),
        end: new Date(endDate as string)
      };
    } else {
      // Default to last 30 days
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 30);
      dateRange = { start, end };
    }

    // Build filters
    const filters: any = { userId, dateRange };
    
    if (templateId) {
      filters.templateId = parseInt(templateId as string);
    }
    
    if (customerId) {
      filters.customerId = parseInt(customerId as string);
    }

    // Get email metrics
    const metrics = await EmailTrackingService.calculateEmailMetrics(filters);

    // Get recent activity
    const recentActivity = await EmailAnalytics.findAll({
      where: {
        userId,
        sentAt: { [Op.between]: [dateRange.start, dateRange.end] }
      },
      include: [
        { model: EmailDelivery, as: 'emailDelivery', include: [{ model: EmailTemplate, as: 'emailTemplate' }] },
        { model: Customer, as: 'customer', attributes: ['name'] }
      ],
      order: [['sentAt', 'DESC']],
      limit: 10,
      raw: true
    });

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

    res.json({
      metrics,
      recentActivity,
      topTemplates,
      dateRange
    });

  } catch (error) {
    console.error('Error getting dashboard metrics:', error);
    res.status(500).json({ error: 'Failed to get dashboard metrics' });
  }
});

// GET /api/analytics/email/performance - Detailed performance data
router.get('/email/performance', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const { startDate, endDate, groupBy = 'daily' } = req.query;

    // Parse date range
    let dateRange;
    if (startDate && endDate) {
      dateRange = {
        start: new Date(startDate as string),
        end: new Date(endDate as string)
      };
    } else {
      // Default to last 90 days
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 90);
      dateRange = { start, end };
    }

    let performanceData;

    if (groupBy === 'daily') {
      // Group by day
      performanceData = await EmailAnalytics.findAll({
        where: {
          userId,
          sentAt: { [Op.between]: [dateRange.start, dateRange.end] }
        },
        attributes: [
          [fn('DATE', col('sentAt')), 'date'],
          [fn('COUNT', col('id')), 'sent'],
          [fn('SUM', col('openCount')), 'opened'],
          [fn('SUM', col('clickCount')), 'clicked'],
          [fn('SUM', col('conversionValue')), 'revenue']
        ],
        group: [fn('DATE', col('sentAt'))],
        order: [[fn('DATE', col('sentAt')), 'ASC']],
        raw: true
      });
    } else if (groupBy === 'weekly') {
      // Group by week
      performanceData = await EmailAnalytics.findAll({
        where: {
          userId,
          sentAt: { [Op.between]: [dateRange.start, dateRange.end] }
        },
        attributes: [
          [fn('YEARWEEK', col('sentAt')), 'week'],
          [fn('COUNT', col('id')), 'sent'],
          [fn('SUM', col('openCount')), 'opened'],
          [fn('SUM', col('clickCount')), 'clicked'],
          [fn('SUM', col('conversionValue')), 'revenue']
        ],
        group: [fn('YEARWEEK', col('sentAt'))],
        order: [[fn('YEARWEEK', col('sentAt')), 'ASC']],
        raw: true
      });
    } else {
      // Group by month
      performanceData = await EmailAnalytics.findAll({
        where: {
          userId,
          sentAt: { [Op.between]: [dateRange.start, dateRange.end] }
        },
        attributes: [
          [fn('DATE_FORMAT', col('sentAt'), '%Y-%m'), 'month'],
          [fn('COUNT', col('id')), 'sent'],
          [fn('SUM', col('openCount')), 'opened'],
          [fn('SUM', col('clickCount')), 'clicked'],
          [fn('SUM', col('conversionValue')), 'revenue']
        ],
        group: [fn('DATE_FORMAT', col('sentAt'), '%Y-%m')],
        order: [[fn('DATE_FORMAT', col('sentAt'), '%Y-%m'), 'ASC']],
        raw: true
      });
    }

    // Calculate rates and percentages
    const processedData = performanceData.map(item => {
      const sent = parseInt(item.sent as string) || 0;
      const opened = parseInt(item.opened as string) || 0;
      const clicked = parseInt(item.clicked as string) || 0;
      const revenue = parseFloat(item.revenue as string) || 0;

      return {
        period: item.date || item.week || item.month,
        sent,
        opened,
        clicked,
        revenue,
        openRate: sent > 0 ? (opened / sent) * 100 : 0,
        clickRate: sent > 0 ? (clicked / sent) * 100 : 0,
        conversionRate: sent > 0 ? (revenue > 0 ? 1 : 0) * 100 : 0
      };
    });

    res.json({
      performanceData: processedData,
      groupBy,
      dateRange
    });

  } catch (error) {
    console.error('Error getting performance data:', error);
    res.status(500).json({ error: 'Failed to get performance data' });
  }
});

// GET /api/analytics/templates/:id/performance - Template-specific metrics
router.get('/templates/:id/performance', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const { id } = req.params;
    const { startDate, endDate } = req.query;

    // Parse date range
    let dateRange;
    if (startDate && endDate) {
      dateRange = {
        start: new Date(startDate as string),
        end: new Date(endDate as string)
      };
    } else {
      // Default to last 30 days
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 30);
      dateRange = { start, end };
    }

    // Get template performance
    const templatePerformance = await EmailTrackingService.getTemplatePerformance(parseInt(id));

    // Get detailed analytics for this template
    const analytics = await EmailAnalytics.findAll({
      where: {
        userId,
        templateId: parseInt(id),
        sentAt: { [Op.between]: [dateRange.start, dateRange.end] }
      },
      include: [
        { model: Customer, as: 'customer', attributes: ['name', 'email'] },
        { model: EmailDelivery, as: 'emailDelivery' }
      ],
      order: [['sentAt', 'DESC']],
      raw: true
    });

    // Get device breakdown for this template
    const deviceBreakdown = await EmailAnalytics.findAll({
      where: {
        userId,
        templateId: parseInt(id),
        sentAt: { [Op.between]: [dateRange.start, dateRange.end] }
      },
      attributes: [
        'deviceType',
        [fn('COUNT', col('id')), 'count'],
        [fn('AVG', col('openCount')), 'avgOpens'],
        [fn('AVG', col('clickCount')), 'avgClicks']
      ],
      group: ['deviceType'],
      raw: true
    });

    // Get email client breakdown for this template
    const clientBreakdown = await EmailAnalytics.findAll({
      where: {
        userId,
        templateId: parseInt(id),
        sentAt: { [Op.between]: [dateRange.start, dateRange.end] }
      },
      attributes: [
        'emailClient',
        [fn('COUNT', col('id')), 'count'],
        [fn('AVG', col('openCount')), 'avgOpens'],
        [fn('AVG', col('clickCount')), 'avgClicks']
      ],
      group: ['emailClient'],
      order: [[fn('COUNT', col('id')), 'DESC']],
      limit: 10,
      raw: true
    });

    res.json({
      templatePerformance,
      analytics,
      deviceBreakdown,
      clientBreakdown,
      dateRange
    });

  } catch (error) {
    console.error('Error getting template performance:', error);
    res.status(500).json({ error: 'Failed to get template performance' });
  }
});

// GET /api/analytics/customers/:id/engagement - Customer engagement data
router.get('/customers/:id/engagement', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const { id } = req.params;
    const { startDate, endDate } = req.query;

    // Parse date range
    let dateRange;
    if (startDate && endDate) {
      dateRange = {
        start: new Date(startDate as string),
        end: new Date(endDate as string)
      };
    } else {
      // Default to last 90 days
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 90);
      dateRange = { start, end };
    }

    // Get customer engagement
    const customerEngagement = await EmailTrackingService.getCustomerEngagement(parseInt(id));

    // Get detailed analytics for this customer
    const analytics = await EmailAnalytics.findAll({
      where: {
        userId,
        customerId: parseInt(id),
        sentAt: { [Op.between]: [dateRange.start, dateRange.end] }
      },
      include: [
        { model: EmailDelivery, as: 'emailDelivery', include: [{ model: EmailTemplate, as: 'emailTemplate' }] }
      ],
      order: [['sentAt', 'DESC']],
      raw: true
    });

    // Get engagement timeline
    const engagementTimeline = await EmailAnalytics.findAll({
      where: {
        userId,
        customerId: parseInt(id),
        sentAt: { [Op.between]: [dateRange.start, dateRange.end] }
      },
      attributes: [
        [fn('DATE', col('sentAt')), 'date'],
        [fn('COUNT', col('id')), 'emailsSent'],
        [fn('SUM', col('openCount')), 'totalOpens'],
        [fn('SUM', col('clickCount')), 'totalClicks']
      ],
      group: [fn('DATE', col('sentAt'))],
      order: [[fn('DATE', col('sentAt')), 'ASC']],
      raw: true
    });

    // Get preferred sending times
    const sendingTimes = await EmailAnalytics.findAll({
      where: {
        userId,
        customerId: parseInt(id),
        sentAt: { [Op.between]: [dateRange.start, dateRange.end] }
      },
      attributes: [
        [fn('HOUR', col('sentAt')), 'hour'],
        [fn('COUNT', col('id')), 'count'],
        [fn('AVG', col('openCount')), 'avgOpens']
      ],
      group: [fn('HOUR', col('sentAt'))],
      order: [[fn('COUNT', col('id')), 'DESC']],
      raw: true
    });

    res.json({
      customerEngagement,
      analytics,
      engagementTimeline,
      sendingTimes,
      dateRange
    });

  } catch (error) {
    console.error('Error getting customer engagement:', error);
    res.status(500).json({ error: 'Failed to get customer engagement' });
  }
});

// POST /api/analytics/reports/email - Generate custom reports
router.post('/reports/email', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const { reportType, dateRange, filters, format = 'json' } = req.body;

    if (!dateRange || !dateRange.start || !dateRange.end) {
      return res.status(400).json({ error: 'Date range is required' });
    }

    const startDate = new Date(dateRange.start);
    const endDate = new Date(dateRange.end);

    let reportData;

    switch (reportType) {
      case 'engagement':
        reportData = await EmailTrackingService.generateEngagementReport(userId, { startDate, endDate });
        break;
      
      case 'performance':
        reportData = await EmailTrackingService.calculateEmailMetrics({ userId, dateRange: { startDate, endDate } });
        break;
      
      case 'customers':
        // Get customer engagement report
        const customers = await Customer.findAll({
          where: { userId },
          include: [
            {
              model: EmailAnalytics,
              as: 'emailAnalytics',
              where: {
                sentAt: { [Op.between]: [startDate, endDate] }
              },
              required: false
            }
          ]
        });
        
        reportData = {
          totalCustomers: customers.length,
          customers: customers.map(customer => ({
            id: customer.id,
            name: customer.name,
            email: customer.email,
            totalEmails: customer.emailAnalytics?.length || 0,
            totalOpens: customer.emailAnalytics?.reduce((sum, a) => sum + (a.openCount || 0), 0) || 0,
            totalClicks: customer.emailAnalytics?.reduce((sum, a) => sum + (a.clickCount || 0), 0) || 0
          }))
        };
        break;
      
      default:
        return res.status(400).json({ error: 'Invalid report type' });
    }

    if (format === 'csv') {
      // TODO: Implement CSV export
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${reportType}-report-${new Date().toISOString().split('T')[0]}.csv"`);
      res.send('CSV export not yet implemented');
    } else {
      res.json({
        reportType,
        dateRange,
        filters,
        generatedAt: new Date().toISOString(),
        data: reportData
      });
    }

  } catch (error) {
    console.error('Error generating report:', error);
    res.status(500).json({ error: 'Failed to generate report' });
  }
});

// GET /api/analytics/exports/email - Export analytics data
router.get('/exports/email', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const { startDate, endDate, format = 'json', includeDetails = false } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'Start and end dates are required' });
    }

    const start = new Date(startDate as string);
    const end = new Date(endDate as string);

    // Get analytics data
    const analytics = await EmailAnalytics.findAll({
      where: {
        userId,
        sentAt: { [Op.between]: [start, end] }
      },
      include: includeDetails === 'true' ? [
        { model: EmailDelivery, as: 'emailDelivery', include: [{ model: EmailTemplate, as: 'emailTemplate' }] },
        { model: Customer, as: 'customer', attributes: ['name', 'email'] }
      ] : [],
      order: [['sentAt', 'DESC']],
      raw: true
    });

    if (format === 'csv') {
      // TODO: Implement CSV export
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="email-analytics-${start.toISOString().split('T')[0]}-to-${end.toISOString().split('T')[0]}.csv"`);
      res.send('CSV export not yet implemented');
    } else {
      res.json({
        exportType: 'email-analytics',
        dateRange: { start, end },
        recordCount: analytics.length,
        exportedAt: new Date().toISOString(),
        data: analytics
      });
    }

  } catch (error) {
    console.error('Error exporting analytics:', error);
    res.status(500).json({ error: 'Failed to export analytics' });
  }
});

// GET /api/analytics/insights - Get AI-powered insights
router.get('/insights', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const { startDate, endDate } = req.query;

    // Parse date range
    let dateRange;
    if (startDate && endDate) {
      dateRange = {
        start: new Date(startDate as string),
        end: new Date(endDate as string)
      };
    } else {
      // Default to last 30 days
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 30);
      dateRange = { start, end };
    }

    // Get metrics for insights
    const metrics = await EmailTrackingService.calculateEmailMetrics({ userId, dateRange });

    // Generate insights based on metrics
    const insights = [];

    // Open rate insights
    if (metrics.openRate < 20) {
      insights.push({
        type: 'opportunity',
        message: 'Low open rates detected. Consider improving subject lines and sender reputation.',
        impact: 'high',
        metric: 'openRate',
        currentValue: metrics.openRate,
        targetValue: 25,
        suggestions: [
          'A/B test different subject lines',
          'Improve sender reputation',
          'Send emails at optimal times',
          'Segment your audience better'
        ]
      });
    } else if (metrics.openRate > 40) {
      insights.push({
        type: 'trend',
        message: 'Excellent open rates! Your subject lines and sender reputation are performing well.',
        impact: 'low',
        metric: 'openRate',
        currentValue: metrics.openRate
      });
    }

    // Click rate insights
    if (metrics.clickRate < 5) {
      insights.push({
        type: 'opportunity',
        message: 'Low click rates suggest content or call-to-action improvements needed.',
        impact: 'medium',
        metric: 'clickRate',
        currentValue: metrics.clickRate,
        targetValue: 8,
        suggestions: [
          'Improve call-to-action buttons',
          'Enhance email content relevance',
          'Test different content layouts',
          'Optimize for mobile devices'
        ]
      });
    }

    // Device insights
    if (metrics.deviceBreakdown.mobile.rate > 60) {
      insights.push({
        type: 'trend',
        message: 'High mobile usage detected. Ensure your emails are mobile-optimized.',
        impact: 'medium',
        metric: 'mobileUsage',
        currentValue: metrics.deviceBreakdown.mobile.rate,
        suggestions: [
          'Test email rendering on mobile devices',
          'Use mobile-friendly button sizes',
          'Optimize content for small screens'
        ]
      });
    }

    // Time insights
    if (metrics.averageTimeToOpen < 5) {
      insights.push({
        type: 'trend',
        message: 'Fast email opens indicate good subject line effectiveness.',
        impact: 'low',
        metric: 'timeToOpen',
        currentValue: metrics.averageTimeToOpen
      });
    }

    // Revenue insights
    if (metrics.totalRevenue > 0 && metrics.conversionRate < 2) {
      insights.push({
        type: 'opportunity',
        message: 'Low conversion rate despite revenue generation. Focus on improving conversion funnel.',
        impact: 'high',
        metric: 'conversionRate',
        currentValue: metrics.conversionRate,
        targetValue: 5,
        suggestions: [
          'Optimize landing pages',
          'Improve email-to-purchase flow',
          'Test different conversion paths',
          'Enhance customer experience'
        ]
      });
    }

    res.json({
      insights,
      metrics,
      dateRange,
      generatedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error getting insights:', error);
    res.status(500).json({ error: 'Failed to get insights' });
  }
});

export default router;
