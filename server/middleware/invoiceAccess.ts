import { Request, Response, NextFunction } from 'express';
import { Invoice } from '../models';

export const validateInvoiceAccess = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    // Get invoice
    const invoice = await Invoice.findByPk(id);
    
    if (!invoice) {
      res.status(404).json({ error: 'Invoice not found' });
      return;
    }

    // Check if user owns the invoice or is admin
    if (invoice.userId !== req.user.id && req.user.role !== 'admin') {
      res.status(403).json({ error: 'Access denied to this invoice' });
      return;
    }

    // Add invoice to request for later use
    (req as any).invoice = invoice;
    
    next();
  } catch (error) {
    console.error('Invoice access validation error:', error);
    res.status(500).json({ error: 'Failed to validate invoice access' });
  }
};

// Middleware to check if invoice can be edited
export const validateInvoiceEditAccess = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    // Get invoice
    const invoice = await Invoice.findByPk(id);
    
    if (!invoice) {
      res.status(404).json({ error: 'Invoice not found' });
      return;
    }

    // Check if user owns the invoice or is admin
    if (invoice.userId !== req.user.id && req.user.role !== 'admin') {
      res.status(403).json({ error: 'Access denied to this invoice' });
      return;
    }

    // Check if invoice can be edited
    if (!invoice.canBeEdited()) {
      res.status(400).json({ 
        error: 'Invoice cannot be edited in its current status' 
      });
      return;
    }

    // Add invoice to request for later use
    (req as any).invoice = invoice;
    
    next();
  } catch (error) {
    console.error('Invoice edit access validation error:', error);
    res.status(500).json({ error: 'Failed to validate invoice edit access' });
  }
};

// Middleware to check if invoice can be deleted
export const validateInvoiceDeleteAccess = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    // Get invoice
    const invoice = await Invoice.findByPk(id);
    
    if (!invoice) {
      res.status(404).json({ error: 'Invoice not found' });
      return;
    }

    // Check if user owns the invoice or is admin
    if (invoice.userId !== req.user.id && req.user.role !== 'admin') {
      res.status(403).json({ error: 'Access denied to this invoice' });
      return;
    }

    // Check if invoice can be deleted
    if (!invoice.canBeDeleted()) {
      res.status(400).json({ 
        error: 'Invoice cannot be deleted in its current status' 
      });
      return;
    }

    // Add invoice to request for later use
    (req as any).invoice = invoice;
    
    next();
  } catch (error) {
    console.error('Invoice delete access validation error:', error);
    res.status(500).json({ error: 'Failed to validate invoice delete access' });
  }
};

// Middleware to check if invoice can be sent
export const validateInvoiceSendAccess = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    // Get invoice
    const invoice = await Invoice.findByPk(id);
    
    if (!invoice) {
      res.status(404).json({ error: 'Invoice not found' });
      return;
    }

    // Check if user owns the invoice or is admin
    if (invoice.userId !== req.user.id && req.user.role !== 'admin') {
      res.status(403).json({ error: 'Access denied to this invoice' });
      return;
    }

    // Check if invoice can be sent
    if (!invoice.canBeSent()) {
      res.status(400).json({ 
        error: 'Invoice cannot be sent in its current status' 
      });
      return;
    }

    // Add invoice to request for later use
    (req as any).invoice = invoice;
    
    next();
  } catch (error) {
    console.error('Invoice send access validation error:', error);
    res.status(500).json({ error: 'Failed to validate invoice send access' });
  }
};
