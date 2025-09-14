export async function shareInvoicePDF(
  pdfBlob: Blob,
  customerEmail: string | undefined,
  invoiceNumber: string,
  opts?: { customerName?: string; companyName?: string; userFullName?: string }
) {
  // Ensure we have a real PDF blob
  let blobToUse = pdfBlob;
  if (!blobToUse || (blobToUse as any).size === 0) {
    // Some platforms return an opaque/empty blob. Try to coerce into a real PDF blob.
    const ab = await pdfBlob.arrayBuffer();
    blobToUse = new Blob([ab], { type: 'application/pdf' });
  }

  const fileName = `Invoice-${invoiceNumber}.pdf`;
  const invoiceFile = new File([blobToUse], fileName || `Invoice-${Date.now()}.pdf`, {
    type: 'application/pdf',
    lastModified: Date.now()
  });

  const greetingName = opts?.customerName || opts?.companyName || customerEmail || 'there';
  const signer = [opts?.userFullName, opts?.companyName].filter(Boolean).join(' | ');
  const subject = `Invoice ${invoiceNumber}`;
  const body = `Hello ${greetingName},\n\nPlease find attached Invoice ${invoiceNumber}.\n\nKind regards,\n${signer}`;

  const canShareFiles =
    typeof navigator !== 'undefined' &&
    (navigator as any).canShare &&
    (navigator as any).canShare({ files: [invoiceFile] });

  if (canShareFiles) {
    const shareData: any = {
      files: [invoiceFile],
      title: subject,
      text: body
    };

    try {
      await (navigator as any).share(shareData);
      return;
    } catch (err: any) {
      // Known Windows Mail issue: shows "no_name" or rejects attachments
      const msg = String(err?.message || err);
      if (!/no_name/i.test(msg)) {
        // Fall through to fallback for any share failure
      }
    }
  }

  // Fallback 1: force a download so the user can attach manually
  try {
    const url = URL.createObjectURL(blobToUse);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2500);
  } catch (_) {
    // ignore
  }

  // Fallback 2: open default email client with prefilled subject/body (attachments not supported by mailto)
  const mailto = `mailto:${encodeURIComponent(customerEmail || '')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    body + '\n\n(If the file did not attach automatically, please attach the downloaded PDF.)'
  )}`;
  window.location.href = mailto;
}
