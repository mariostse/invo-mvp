export interface ValidationError {
  type: 'error' | 'warning';
  message: string;
  line?: number;
  column?: number;
  code: string;
}

export interface ValidationWarning {
  type: 'warning';
  message: string;
  line?: number;
  column?: number;
  code: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface AccessibilityScore {
  score: number; // 0-100
  level: 'excellent' | 'good' | 'fair' | 'poor';
  issues: string[];
  recommendations: string[];
}

export interface ClientCompatibility {
  gmail: 'compatible' | 'partial' | 'incompatible';
  outlook: 'compatible' | 'partial' | 'incompatible';
  appleMail: 'compatible' | 'partial' | 'incompatible';
  thunderbird: 'compatible' | 'partial' | 'incompatible';
  issues: string[];
}

export class EmailValidator {
  /**
   * Validate HTML content
   */
  static validateHTML(htmlContent: string): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];

    // Check for basic HTML structure
    if (!htmlContent.includes('<html') && !htmlContent.includes('<body')) {
      warnings.push({
        type: 'warning',
        message: 'HTML structure is missing. Consider adding <html> and <body> tags for better email client compatibility.',
        code: 'MISSING_HTML_STRUCTURE'
      });
    }

    // Check for inline styles (recommended for email)
    if (htmlContent.includes('<style>') && !htmlContent.includes('style=')) {
      warnings.push({
        type: 'warning',
        message: 'External stylesheets may not work in all email clients. Consider using inline styles.',
        code: 'EXTERNAL_STYLES'
      });
    }

    // Check for responsive design
    if (!htmlContent.includes('viewport') && !htmlContent.includes('max-width')) {
      warnings.push({
        type: 'warning',
        message: 'Consider adding responsive design elements for mobile compatibility.',
        code: 'MISSING_RESPONSIVE_DESIGN'
      });
    }

    // Check for alt attributes on images
    const imgRegex = /<img[^>]*>/gi;
    let match;
    while ((match = imgRegex.exec(htmlContent)) !== null) {
      if (!match[0].includes('alt=')) {
        warnings.push({
          type: 'warning',
          message: 'Images should have alt attributes for accessibility.',
          code: 'MISSING_ALT_ATTRIBUTE'
        });
      }
    }

    // Check for broken links
    const linkRegex = /href=["']([^"']+)["']/gi;
    while ((match = linkRegex.exec(htmlContent)) !== null) {
      const url = match[1];
      if (url.startsWith('http') && !this.isValidUrl(url)) {
        errors.push({
          type: 'error',
          message: `Invalid URL: ${url}`,
          code: 'INVALID_URL'
        });
      }
    }

    // Check for spam triggers
    const spamTriggers = [
      'FREE', 'BUY NOW', 'CLICK HERE', 'MONEY', 'CASH', 'WINNER',
      'URGENT', 'ACT NOW', 'LIMITED TIME', 'SPECIAL OFFER'
    ];

    const upperContent = htmlContent.toUpperCase();
    spamTriggers.forEach(trigger => {
      if (upperContent.includes(trigger)) {
        warnings.push({
          type: 'warning',
          message: `Spam trigger word detected: "${trigger}". Consider using alternative language.`,
          code: 'SPAM_TRIGGER_WORD'
        });
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Validate variables in content
   */
  static validateVariables(content: string, availableVars: string[]): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];

    // Extract variables from content
    const variableRegex = /\{\{([^}]+)\}\}/g;
    const foundVariables = new Set<string>();
    let match;

    while ((match = variableRegex.exec(content)) !== null) {
      foundVariables.add(match[1]);
    }

    // Check for undefined variables
    foundVariables.forEach(variable => {
      if (!availableVars.includes(variable)) {
        errors.push({
          type: 'error',
          message: `Undefined variable: {{${variable}}}`,
          code: 'UNDEFINED_VARIABLE'
        });
      }
    });

    // Check for missing required variables in common templates
    const commonVariables = ['customer.name', 'company.name', 'invoice.number'];
    commonVariables.forEach(variable => {
      if (!foundVariables.has(variable)) {
        warnings.push({
          type: 'warning',
          message: `Consider including common variable: {{${variable}}}`,
          code: 'MISSING_COMMON_VARIABLE'
        });
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Check accessibility score
   */
  static checkAccessibility(htmlContent: string): AccessibilityScore {
    const issues: string[] = [];
    const recommendations: string[] = [];
    let score = 100;

    // Check for alt attributes
    const imgRegex = /<img[^>]*>/gi;
    let match;
    let totalImages = 0;
    let imagesWithAlt = 0;

    while ((match = imgRegex.exec(htmlContent)) !== null) {
      totalImages++;
      if (match[0].includes('alt=')) {
        imagesWithAlt++;
      }
    }

    if (totalImages > 0 && imagesWithAlt < totalImages) {
      score -= 20;
      issues.push(`${totalImages - imagesWithAlt} images missing alt attributes`);
      recommendations.push('Add descriptive alt attributes to all images');
    }

    // Check for heading structure
    const headingRegex = /<h[1-6][^>]*>/gi;
    const headings: string[] = [];
    while ((match = headingRegex.exec(htmlContent)) !== null) {
      headings.push(match[0]);
    }

    if (headings.length === 0) {
      score -= 15;
      issues.push('No heading structure found');
      recommendations.push('Use proper heading tags (h1, h2, h3) for content structure');
    }

    // Check for color contrast (basic check)
    if (htmlContent.includes('color: #') || htmlContent.includes('background-color: #')) {
      score -= 10;
      issues.push('Custom colors detected');
      recommendations.push('Ensure sufficient color contrast for readability');
    }

    // Check for table structure
    if (htmlContent.includes('<table>') && !htmlContent.includes('<th>')) {
      score -= 10;
      issues.push('Tables without headers detected');
      recommendations.push('Use table headers for better accessibility');
    }

    // Determine level
    let level: 'excellent' | 'good' | 'fair' | 'poor';
    if (score >= 90) level = 'excellent';
    else if (score >= 75) level = 'good';
    else if (score >= 60) level = 'fair';
    else level = 'poor';

    return {
      score,
      level,
      issues,
      recommendations
    };
  }

  /**
   * Test client compatibility
   */
  static testClientCompatibility(htmlContent: string): ClientCompatibility {
    const issues: string[] = [];
    let gmail: 'compatible' | 'partial' | 'incompatible' = 'compatible';
    let outlook: 'compatible' | 'partial' | 'incompatible' = 'compatible';
    let appleMail: 'compatible' | 'partial' | 'incompatible' = 'compatible';
    let thunderbird: 'compatible' | 'partial' | 'incompatible' = 'compatible';

    // Check for CSS properties that may not work in all clients
    const problematicCSS = [
      'position: fixed',
      'position: absolute',
      'float:',
      'z-index:',
      'opacity:',
      'transform:',
      'animation:',
      'transition:'
    ];

    problematicCSS.forEach(css => {
      if (htmlContent.includes(css)) {
        issues.push(`CSS property "${css}" may not work in all email clients`);
      }
    });

    // Check for external stylesheets
    if (htmlContent.includes('<link') || htmlContent.includes('<style>')) {
      gmail = 'partial';
      outlook = 'partial';
      issues.push('External stylesheets may not work in Gmail and Outlook');
    }

    // Check for JavaScript (not supported in most email clients)
    if (htmlContent.includes('<script') || htmlContent.includes('javascript:')) {
      gmail = 'incompatible';
      outlook = 'incompatible';
      appleMail = 'incompatible';
      thunderbird = 'incompatible';
      issues.push('JavaScript is not supported in email clients');
    }

    // Check for media queries
    if (htmlContent.includes('@media')) {
      gmail = 'partial';
      outlook = 'partial';
      issues.push('Media queries may not work in Gmail and Outlook');
    }

    // Check for web fonts
    if (htmlContent.includes('@font-face') || htmlContent.includes('font-family:') && htmlContent.includes('Google Fonts')) {
      gmail = 'partial';
      outlook = 'partial';
      issues.push('Web fonts may not work in Gmail and Outlook');
    }

    // Check for complex layouts
    const complexLayouts = ['display: flex', 'display: grid', 'flexbox', 'grid'];
    complexLayouts.forEach(layout => {
      if (htmlContent.includes(layout)) {
        gmail = 'partial';
        outlook = 'partial';
        issues.push(`Layout property "${layout}" may not work in Gmail and Outlook`);
      }
    });

    return {
      gmail,
      outlook,
      appleMail,
      thunderbird,
      issues
    };
  }

  /**
   * Validate URL format
   */
  private static isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get spam score
   */
  static getSpamScore(htmlContent: string): number {
    let score = 0;
    const upperContent = htmlContent.toUpperCase();

    // Spam indicators
    const spamIndicators = [
      { word: 'FREE', score: 3 },
      { word: 'BUY NOW', score: 3 },
      { word: 'CLICK HERE', score: 2 },
      { word: 'MONEY', score: 2 },
      { word: 'CASH', score: 2 },
      { word: 'WINNER', score: 3 },
      { word: 'URGENT', score: 3 },
      { word: 'ACT NOW', score: 3 },
      { word: 'LIMITED TIME', score: 2 },
      { word: 'SPECIAL OFFER', score: 2 },
      { word: 'GUARANTEED', score: 2 },
      { word: 'NO RISK', score: 2 },
      { word: '100% FREE', score: 4 },
      { word: 'MAKE MONEY', score: 4 },
      { word: 'WORK FROM HOME', score: 3 }
    ];

    spamIndicators.forEach(indicator => {
      if (upperContent.includes(indicator.word)) {
        score += indicator.score;
      }
    });

    // Excessive punctuation
    const exclamationCount = (htmlContent.match(/!/g) || []).length;
    if (exclamationCount > 3) {
      score += Math.min(exclamationCount - 3, 5);
    }

    // Excessive capitalization
    const words = htmlContent.split(/\s+/);
    const allCapsWords = words.filter(word => 
      word.length > 2 && word === word.toUpperCase() && /^[A-Z]+$/.test(word)
    ).length;
    
    if (allCapsWords > 5) {
      score += Math.min(allCapsWords - 5, 3);
    }

    // Link density
    const linkCount = (htmlContent.match(/<a[^>]*>/gi) || []).length;
    const wordCount = words.length;
    const linkDensity = linkCount / wordCount;
    
    if (linkDensity > 0.1) { // More than 10% links
      score += 2;
    }

    return Math.min(score, 10); // Cap at 10
  }

  /**
   * Get validation summary
   */
  static getValidationSummary(validation: ValidationResult): {
    status: 'pass' | 'warn' | 'fail';
    message: string;
    actionRequired: boolean;
  } {
    if (validation.errors.length === 0 && validation.warnings.length === 0) {
      return {
        status: 'pass',
        message: 'Template validation passed successfully',
        actionRequired: false
      };
    }

    if (validation.errors.length === 0) {
      return {
        status: 'warn',
        message: `Template has ${validation.warnings.length} warnings but no errors`,
        actionRequired: false
      };
    }

    return {
      status: 'fail',
      message: `Template has ${validation.errors.length} errors that must be fixed`,
      actionRequired: true
    };
  }
}
