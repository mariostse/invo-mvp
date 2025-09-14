import { EmailTrackingService } from './EmailTrackingService';

// Types for UTM parameters and content processing
export interface UTMParameters {
  source: string;
  medium: string;
  campaign: string;
  content?: string;
  term?: string;
}

export interface TrackingConfig {
  emailDeliveryId: number;
  enableOpenTracking: boolean;
  enableClickTracking: boolean;
  enableUTMTracking: boolean;
  utmParams?: UTMParameters;
}

export interface ProcessedEmailContent {
  htmlContent: string;
  textContent: string;
  trackingPixel?: string;
  processedLinks: string[];
}

export class EmailContentProcessor {
  // Inject tracking pixel into HTML content
  static async injectTrackingPixel(htmlContent: string, trackingId: string): Promise<string> {
    try {
      // Generate tracking pixel
      const trackingPixel = EmailTrackingService.generateTrackingPixel(parseInt(trackingId));
      
      // Find the closing </body> tag and insert tracking pixel before it
      if (htmlContent.includes('</body>')) {
        return htmlContent.replace('</body>', `${trackingPixel}\n</body>`);
      }
      
      // If no body tag, append to the end
      return htmlContent + trackingPixel;
      
    } catch (error) {
      console.error('Error injecting tracking pixel:', error);
      // Return original content if tracking fails
      return htmlContent;
    }
  }

  // Process links for click tracking
  static async processLinksForTracking(htmlContent: string, emailDeliveryId: number): Promise<string> {
    try {
      // Regular expression to find all href attributes in anchor tags
      const linkRegex = /<a[^>]+href=["']([^"']+)["'][^>]*>/gi;
      let processedContent = htmlContent;
      let match;
      const processedLinks: string[] = [];

      while ((match = linkRegex.exec(htmlContent)) !== null) {
        const fullTag = match[0];
        const originalUrl = match[1];
        
        // Skip tracking URLs and unsubscribe links
        if (this.shouldSkipTracking(originalUrl)) {
          continue;
        }

        // Generate tracking URL
        const trackingUrl = EmailTrackingService.generateClickTrackingUrl(originalUrl, emailDeliveryId);
        
        // Replace the original href with tracking URL
        const newTag = fullTag.replace(
          /href=["']([^"']+)["']/i,
          `href="${trackingUrl}"`
        );
        
        processedContent = processedContent.replace(fullTag, newTag);
        processedLinks.push(originalUrl);
      }

      return processedContent;
      
    } catch (error) {
      console.error('Error processing links for tracking:', error);
      // Return original content if processing fails
      return htmlContent;
    }
  }

  // Check if a URL should skip tracking
  private static shouldSkipTracking(url: string): boolean {
    const skipPatterns = [
      /^mailto:/i,
      /^tel:/i,
      /^javascript:/i,
      /unsubscribe/i,
      /opt-out/i,
      /tracking/i,
      /pixel/i
    ];

    return skipPatterns.some(pattern => pattern.test(url));
  }

  // Generate UTM parameters
  static generateUTMParameters(source: string, campaign: string, content?: string, term?: string): UTMParameters {
    return {
      source: source || 'email',
      medium: 'email',
      campaign: campaign || 'invoice',
      content: content,
      term: term
    };
  }

  // Enhance links with UTM parameters
  static enhanceLinksWithUTM(htmlContent: string, utmParams: UTMParameters): string {
    try {
      // Regular expression to find all href attributes in anchor tags
      const linkRegex = /<a[^>]+href=["']([^"']+)["'][^>]*>/gi;
      let processedContent = htmlContent;
      let match;

      while ((match = linkRegex.exec(htmlContent)) !== null) {
        const fullTag = match[0];
        const originalUrl = match[1];
        
        // Skip non-HTTP URLs and unsubscribe links
        if (!this.isValidUrlForUTM(originalUrl)) {
          continue;
        }

        // Add UTM parameters to URL
        const enhancedUrl = this.addUTMParameters(originalUrl, utmParams);
        
        // Replace the original href with enhanced URL
        const newTag = fullTag.replace(
          /href=["']([^"']+)["']/i,
          `href="${enhancedUrl}"`
        );
        
        processedContent = processedContent.replace(fullTag, newTag);
      }

      return processedContent;
      
    } catch (error) {
      console.error('Error enhancing links with UTM parameters:', error);
      // Return original content if processing fails
      return htmlContent;
    }
  }

  // Check if URL is valid for UTM parameters
  private static isValidUrlForUTM(url: string): boolean {
    try {
      const urlObj = new URL(url);
      return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch {
      return false;
    }
  }

  // Add UTM parameters to URL
  private static addUTMParameters(url: string, utmParams: UTMParameters): string {
    try {
      const urlObj = new URL(url);
      
      // Add UTM parameters
      urlObj.searchParams.set('utm_source', utmParams.source);
      urlObj.searchParams.set('utm_medium', utmParams.medium);
      urlObj.searchParams.set('utm_campaign', utmParams.campaign);
      
      if (utmParams.content) {
        urlObj.searchParams.set('utm_content', utmParams.content);
      }
      
      if (utmParams.term) {
        urlObj.searchParams.set('utm_term', utmParams.term);
      }
      
      return urlObj.toString();
      
    } catch (error) {
      console.error('Error adding UTM parameters:', error);
      return url;
    }
  }

  // Process complete email content with all tracking features
  static async processEmailContent(
    htmlContent: string,
    textContent: string,
    config: TrackingConfig
  ): Promise<ProcessedEmailContent> {
    try {
      let processedHtml = htmlContent;
      let processedText = textContent;
      let trackingPixel: string | undefined;
      const processedLinks: string[] = [];

      // Process HTML content
      if (config.enableClickTracking) {
        processedHtml = await this.processLinksForTracking(processedHtml, config.emailDeliveryId);
      }

      if (config.enableUTMTracking && config.utmParams) {
        processedHtml = this.enhanceLinksWithUTM(processedHtml, config.utmParams);
      }

      if (config.enableOpenTracking) {
        trackingPixel = EmailTrackingService.generateTrackingPixel(config.emailDeliveryId);
        processedHtml = await this.injectTrackingPixel(processedHtml, config.emailDeliveryId.toString());
      }

      // Process text content (simplified - just add UTM parameters to URLs)
      if (config.enableUTMTracking && config.utmParams) {
        processedText = this.addUTMToTextContent(processedText, config.utmParams);
      }

      return {
        htmlContent: processedHtml,
        textContent: processedText,
        trackingPixel,
        processedLinks
      };

    } catch (error) {
      console.error('Error processing email content:', error);
      // Return original content if processing fails
      return {
        htmlContent,
        textContent,
        processedLinks: []
      };
    }
  }

  // Add UTM parameters to text content URLs
  private static addUTMToTextContent(textContent: string, utmParams: UTMParameters): string {
    try {
      // Simple URL regex for text content
      const urlRegex = /(https?:\/\/[^\s]+)/g;
      
      return textContent.replace(urlRegex, (url) => {
        try {
          const urlObj = new URL(url);
          
          // Add UTM parameters
          urlObj.searchParams.set('utm_source', utmParams.source);
          urlObj.searchParams.set('utm_medium', utmParams.medium);
          urlObj.searchParams.set('utm_campaign', utmParams.campaign);
          
          if (utmParams.content) {
            urlObj.searchParams.set('utm_content', utmParams.content);
          }
          
          if (utmParams.term) {
            urlObj.searchParams.set('utm_term', utmParams.term);
          }
          
          return urlObj.toString();
        } catch {
          return url;
        }
      });
      
    } catch (error) {
      console.error('Error adding UTM to text content:', error);
      return textContent;
    }
  }

  // Generate campaign-specific UTM parameters
  static generateCampaignUTMParameters(
    campaignType: 'invoice' | 'reminder' | 'receipt' | 'welcome' | 'custom',
    campaignName?: string,
    content?: string
  ): UTMParameters {
    const baseParams = {
      source: 'email',
      medium: 'email',
      campaign: campaignName || campaignType,
      content: content || campaignType
    };

    switch (campaignType) {
      case 'invoice':
        return {
          ...baseParams,
          campaign: campaignName || 'invoice-notification',
          content: content || 'invoice-email'
        };
      
      case 'reminder':
        return {
          ...baseParams,
          campaign: campaignName || 'payment-reminder',
          content: content || 'reminder-email'
        };
      
      case 'receipt':
        return {
          ...baseParams,
          campaign: campaignName || 'payment-receipt',
          content: content || 'receipt-email'
        };
      
      case 'welcome':
        return {
          ...baseParams,
          campaign: campaignName || 'welcome-series',
          content: content || 'welcome-email'
        };
      
      default:
        return baseParams;
    }
  }

  // Remove tracking elements from content (for privacy compliance)
  static removeTrackingElements(htmlContent: string): string {
    try {
      let cleanedContent = htmlContent;
      
      // Remove tracking pixels
      cleanedContent = cleanedContent.replace(
        /<img[^>]*track\/open\/[^>]*>/gi,
        ''
      );
      
      // Remove tracking parameters from links
      cleanedContent = cleanedContent.replace(
        /href=["']([^"']*track\/click\/[^"']*)["']/gi,
        'href="#"'
      );
      
      // Remove UTM parameters
      cleanedContent = cleanedContent.replace(
        /[?&]utm_[^&\s]*/gi,
        ''
      );
      
      // Clean up empty query strings
      cleanedContent = cleanedContent.replace(
        /\?&/g,
        '?'
      );
      
      cleanedContent = cleanedContent.replace(
        /\?$/g,
        ''
      );
      
      return cleanedContent;
      
    } catch (error) {
      console.error('Error removing tracking elements:', error);
      return htmlContent;
    }
  }

  // Validate email content for tracking compliance
  static validateTrackingCompliance(htmlContent: string): {
    isValid: boolean;
    issues: string[];
    recommendations: string[];
  } {
    const issues: string[] = [];
    const recommendations: string[] = [];

    // Check for tracking pixel
    if (!htmlContent.includes('track/open/')) {
      issues.push('No tracking pixel found');
      recommendations.push('Add tracking pixel for open rate monitoring');
    }

    // Check for tracked links
    if (!htmlContent.includes('track/click/')) {
      issues.push('No click tracking found');
      recommendations.push('Enable click tracking for engagement monitoring');
    }

    // Check for UTM parameters
    if (!htmlContent.includes('utm_')) {
      issues.push('No UTM parameters found');
      recommendations.push('Add UTM parameters for campaign tracking');
    }

    // Check for privacy compliance
    if (!htmlContent.includes('unsubscribe')) {
      issues.push('No unsubscribe link found');
      recommendations.push('Add unsubscribe link for CAN-SPAM compliance');
    }

    // Check for tracking consent notice
    if (!htmlContent.includes('tracking') && !htmlContent.includes('pixel')) {
      recommendations.push('Consider adding tracking consent notice for GDPR compliance');
    }

    return {
      isValid: issues.length === 0,
      issues,
      recommendations
    };
  }

  // Generate tracking report for email content
  static generateTrackingReport(
    originalContent: string,
    processedContent: string,
    config: TrackingConfig
  ): {
    trackingEnabled: boolean;
    features: {
      openTracking: boolean;
      clickTracking: boolean;
      utmTracking: boolean;
    };
    linksProcessed: number;
    trackingPixelAdded: boolean;
    complianceStatus: {
      isValid: boolean;
      issues: string[];
      recommendations: string[];
    };
  } {
    const complianceStatus = this.validateTrackingCompliance(processedContent);
    
    // Count processed links
    const linkRegex = /<a[^>]+href=["']([^"']+)["'][^>]*>/gi;
    const linksProcessed = (processedContent.match(linkRegex) || []).length;
    
    return {
      trackingEnabled: config.enableOpenTracking || config.enableClickTracking || config.enableUTMTracking,
      features: {
        openTracking: config.enableOpenTracking,
        clickTracking: config.enableClickTracking,
        utmTracking: config.enableUTMTracking
      },
      linksProcessed,
      trackingPixelAdded: config.enableOpenTracking,
      complianceStatus
    };
  }
}
