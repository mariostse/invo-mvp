import express from 'express';
import { EmailTrackingService } from '../services/EmailTrackingService';
import { EmailAnalytics } from '../models/EmailAnalytics';
import { EmailDelivery } from '../models/EmailDelivery';
import { User } from '../models/User';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// Utility function to detect device type from user agent
function detectDeviceType(userAgent: string): 'desktop' | 'mobile' | 'tablet' {
  const mobileRegex = /Mobile|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;
  const tabletRegex = /iPad|Android(?=.*\bMobile\b)(?=.*\bSafari\b)/i;
  
  if (tabletRegex.test(userAgent)) {
    return 'tablet';
  } else if (mobileRegex.test(userAgent)) {
    return 'mobile';
  } else {
    return 'desktop';
  }
}

// Utility function to detect email client
function detectEmailClient(userAgent: string): string {
  if (userAgent.includes('Gmail')) return 'Gmail';
  if (userAgent.includes('Outlook')) return 'Outlook';
  if (userAgent.includes('Apple Mail')) return 'Apple Mail';
  if (userAgent.includes('Thunderbird')) return 'Thunderbird';
  if (userAgent.includes('Yahoo Mail')) return 'Yahoo Mail';
  if (userAgent.includes('ProtonMail')) return 'ProtonMail';
  if (userAgent.includes('AOL Mail')) return 'AOL Mail';
  return 'Unknown';
}

// Utility function to detect operating system
function detectOperatingSystem(userAgent: string): string {
  if (userAgent.includes('Windows')) return 'Windows';
  if (userAgent.includes('Mac OS X')) return 'macOS';
  if (userAgent.includes('Linux')) return 'Linux';
  if (userAgent.includes('Android')) return 'Android';
  if (userAgent.includes('iOS')) return 'iOS';
  return 'Unknown';
}

// Utility function to get client IP address
function getClientIP(req: express.Request): string {
  return req.headers['x-forwarded-for'] as string || 
         req.headers['x-real-ip'] as string || 
         req.connection.remoteAddress || 
         req.socket.remoteAddress || 
         'unknown';
}

// GET /track/open/:emailDeliveryId - Email open tracking pixel
router.get('/track/open/:emailDeliveryId', async (req, res) => {
  try {
    const { emailDeliveryId } = req.params;
    const userAgent = req.get('User-Agent') || '';
    const ipAddress = getClientIP(req);
    const referrer = req.get('Referer') || '';
    
    // Detect device and client information
    const deviceType = detectDeviceType(userAgent);
    const emailClient = detectEmailClient(userAgent);
    const operatingSystem = detectOperatingSystem(userAgent);
    
    // Create tracking metadata
    const metadata = {
      userAgent,
      ipAddress,
      timestamp: new Date(),
      deviceType,
      emailClient,
      operatingSystem,
      referrer
    };

    // Record the email open event
    await EmailTrackingService.recordEmailOpen(parseInt(emailDeliveryId), metadata);

    // Return 1x1 transparent PNG pixel
    const pixel = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
    
    res.set({
      'Content-Type': 'image/png',
      'Content-Length': pixel.length.toString(),
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0'
    });
    
    res.send(pixel);

  } catch (error) {
    console.error('Error tracking email open:', error);
    
    // Still return the pixel even if tracking fails
    const pixel = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
    
    res.set({
      'Content-Type': 'image/png',
      'Content-Length': pixel.length.toString(),
      'Cache-Control': 'no-cache, no-store, must-revalidate'
    });
    
    res.send(pixel);
  }
});

// GET /track/click/:emailDeliveryId - Link click tracking with redirect
router.get('/track/click/:emailDeliveryId', async (req, res) => {
  try {
    const { emailDeliveryId } = req.params;
    const { url } = req.query;
    
    if (!url || typeof url !== 'string') {
      return res.status(400).json({ error: 'Missing or invalid URL parameter' });
    }

    const userAgent = req.get('User-Agent') || '';
    const ipAddress = getClientIP(req);
    const referrer = req.get('Referer') || '';
    
    // Detect device and client information
    const deviceType = detectDeviceType(userAgent);
    const emailClient = detectEmailClient(userAgent);
    const operatingSystem = detectOperatingSystem(userAgent);
    
    // Create tracking metadata
    const metadata = {
      userAgent,
      ipAddress,
      timestamp: new Date(),
      deviceType,
      emailClient,
      operatingSystem,
      referrer
    };

    // Record the link click event
    await EmailTrackingService.recordLinkClick(parseInt(emailDeliveryId), url, metadata);

    // Redirect to the original URL
    res.redirect(url);

  } catch (error) {
    console.error('Error tracking link click:', error);
    
    // If tracking fails, still redirect to the URL if available
    const { url } = req.query;
    if (url && typeof url === 'string') {
      res.redirect(url);
    } else {
      res.status(500).json({ error: 'Tracking failed' });
    }
  }
});

// POST /track/conversion - Record conversion events
router.post('/track/conversion', authenticateToken, async (req, res) => {
  try {
    const { emailDeliveryId, conversionData } = req.body;
    
    if (!emailDeliveryId) {
      return res.status(400).json({ error: 'Missing emailDeliveryId' });
    }

    if (!conversionData) {
      return res.status(400).json({ error: 'Missing conversion data' });
    }

    // Validate conversion data
    const { paymentInitiatedAt, paymentCompletedAt, conversionValue, conversionType } = conversionData;
    
    if (!conversionType || !['payment', 'signup', 'download', 'other'].includes(conversionType)) {
      return res.status(400).json({ error: 'Invalid conversion type' });
    }

    // Record the conversion event
    await EmailTrackingService.recordConversion(emailDeliveryId, {
      paymentInitiatedAt: paymentInitiatedAt ? new Date(paymentInitiatedAt) : undefined,
      paymentCompletedAt: paymentCompletedAt ? new Date(paymentCompletedAt) : undefined,
      conversionValue: conversionValue ? parseFloat(conversionValue) : undefined,
      conversionType
    });

    res.json({ success: true, message: 'Conversion recorded successfully' });

  } catch (error) {
    console.error('Error recording conversion:', error);
    res.status(500).json({ error: 'Failed to record conversion' });
  }
});

// GET /track/status/:emailDeliveryId - Get tracking status for an email
router.get('/track/status/:emailDeliveryId', authenticateToken, async (req, res) => {
  try {
    const { emailDeliveryId } = req.params;
    const userId = (req as any).user.id;

    // Find the email delivery and verify ownership
    const emailDelivery = await EmailDelivery.findOne({
      where: { id: emailDeliveryId },
      include: [
        { model: User, as: 'user', attributes: ['id'] }
      ]
    });

    if (!emailDelivery) {
      return res.status(404).json({ error: 'Email delivery not found' });
    }

    if (emailDelivery.user.id !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Get analytics data
    const analytics = await EmailAnalytics.findOne({
      where: { emailDeliveryId: parseInt(emailDeliveryId) }
    });

    if (!analytics) {
      return res.status(404).json({ error: 'Analytics data not found' });
    }

    // Return tracking status
    res.json({
      emailDeliveryId: parseInt(emailDeliveryId),
      status: emailDelivery.status,
      sentAt: analytics.sentAt,
      deliveredAt: analytics.deliveredAt,
      firstOpenedAt: analytics.firstOpenedAt,
      lastOpenedAt: analytics.lastOpenedAt,
      firstClickedAt: analytics.firstClickedAt,
      lastClickedAt: analytics.lastClickedAt,
      openCount: analytics.openCount,
      clickCount: analytics.clickCount,
      uniqueClickCount: analytics.uniqueClickCount,
      deviceType: analytics.deviceType,
      emailClient: analytics.emailClient,
      operatingSystem: analytics.operatingSystem,
      location: analytics.location,
      conversionValue: analytics.conversionValue,
      paymentInitiatedAt: analytics.paymentInitiatedAt,
      paymentCompletedAt: analytics.paymentCompletedAt
    });

  } catch (error) {
    console.error('Error getting tracking status:', error);
    res.status(500).json({ error: 'Failed to get tracking status' });
  }
});

// GET /track/analytics/:emailDeliveryId - Get detailed analytics for an email
router.get('/track/analytics/:emailDeliveryId', authenticateToken, async (req, res) => {
  try {
    const { emailDeliveryId } = req.params;
    const userId = (req as any).user.id;

    // Find the email delivery and verify ownership
    const emailDelivery = await EmailDelivery.findOne({
      where: { id: emailDeliveryId },
      include: [
        { model: User, as: 'user', attributes: ['id'] }
      ]
    });

    if (!emailDelivery) {
      return res.status(404).json({ error: 'Email delivery not found' });
    }

    if (emailDelivery.user.id !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Get analytics data
    const analytics = await EmailAnalytics.findOne({
      where: { emailDeliveryId: parseInt(emailDeliveryId) }
    });

    if (!analytics) {
      return res.status(404).json({ error: 'Analytics data not found' });
    }

    // Calculate engagement metrics
    const timeToFirstOpen = analytics.firstOpenedAt && analytics.sentAt 
      ? Math.round((analytics.firstOpenedAt.getTime() - analytics.sentAt.getTime()) / (1000 * 60))
      : null;

    const timeToFirstClick = analytics.firstClickedAt && analytics.sentAt
      ? Math.round((analytics.firstClickedAt.getTime() - analytics.sentAt.getTime()) / (1000 * 60))
      : null;

    // Return detailed analytics
    res.json({
      emailDeliveryId: parseInt(emailDeliveryId),
      basicMetrics: {
        sentAt: analytics.sentAt,
        deliveredAt: analytics.deliveredAt,
        openCount: analytics.openCount,
        clickCount: analytics.clickCount,
        uniqueClickCount: analytics.uniqueClickCount
      },
      engagementTiming: {
        timeToFirstOpen, // minutes
        timeToFirstClick, // minutes
        totalTimeSpent: analytics.totalTimeSpent, // seconds
        scrollDepth: analytics.scrollDepth // percentage
      },
      deviceInfo: {
        deviceType: analytics.deviceType,
        emailClient: analytics.emailClient,
        operatingSystem: analytics.operatingSystem,
        userAgent: analytics.userAgent
      },
      locationInfo: {
        location: analytics.location,
        ipAddress: analytics.ipAddress
      },
      conversionData: {
        conversionValue: analytics.conversionValue,
        paymentInitiatedAt: analytics.paymentInitiatedAt,
        paymentCompletedAt: analytics.paymentCompletedAt
      },
      utmParameters: {
        source: analytics.utmSource,
        medium: analytics.utmMedium,
        campaign: analytics.utmCampaign,
        content: analytics.utmContent,
        term: analytics.utmTerm
      }
    });

  } catch (error) {
    console.error('Error getting analytics:', error);
    res.status(500).json({ error: 'Failed to get analytics' });
  }
});

// POST /track/bulk-status - Get tracking status for multiple emails
router.post('/track/bulk-status', authenticateToken, async (req, res) => {
  try {
    const { emailDeliveryIds } = req.body;
    const userId = (req as any).user.id;

    if (!emailDeliveryIds || !Array.isArray(emailDeliveryIds)) {
      return res.status(400).json({ error: 'Missing or invalid emailDeliveryIds array' });
    }

    // Get analytics data for multiple emails
    const analytics = await EmailAnalytics.findAll({
      where: { 
        emailDeliveryId: { [require('sequelize').Op.in]: emailDeliveryIds },
        userId
      }
    });

    // Return bulk status
    res.json({
      results: analytics.map(analytic => ({
        emailDeliveryId: analytic.emailDeliveryId,
        status: 'sent', // TODO: Get actual status from EmailDelivery
        sentAt: analytic.sentAt,
        openCount: analytic.openCount,
        clickCount: analytic.clickCount,
        firstOpenedAt: analytic.firstOpenedAt,
        firstClickedAt: analytic.firstClickedAt
      }))
    });

  } catch (error) {
    console.error('Error getting bulk tracking status:', error);
    res.status(500).json({ error: 'Failed to get bulk tracking status' });
  }
});

// GET /track/health - Health check endpoint
router.get('/track/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'Email Tracking Service',
    version: '1.0.0'
  });
});

export default router;
