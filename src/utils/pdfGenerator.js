import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatCurrency, formatDate } from './formatters';

export function generateBillPDF(bill) {
  try {
    const doc = new jsPDF();

    // Header
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('HisaabKitaab', 14, 18);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('Shop Billing System', 14, 25);

    doc.setLineWidth(0.4);
    doc.line(14, 28, 196, 28);

    // Invoice label (top right)
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('INVOICE', 196, 18, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(`Bill No: ${bill.billNumber}`, 196, 25, { align: 'right' });
    doc.text(`Date: ${formatDate(bill.createdAt)}`, 196, 31, { align: 'right' });

    // Customer info
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('Billed To:', 14, 37);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(bill.customerName || '', 14, 44);
    let yPos = 44;
    if (bill.customerPhone) {
      yPos += 6;
      doc.text(`Phone: ${bill.customerPhone}`, 14, yPos);
    }
    if (bill.customerAddress) {
      yPos += 6;
      doc.text(bill.customerAddress, 14, yPos);
    }

    // Items table
    const tableStartY = yPos + 10;
    const rows = (bill.items || []).map((item) => [
      item.productName,
      `${item.quantity} ${item.unit}`,
      formatCurrency(item.price),
      `${item.gstRate}%`,
      formatCurrency(item.subtotal),
      formatCurrency(item.gstAmount),
      formatCurrency(item.total),
    ]);

    autoTable(doc, {
      startY: tableStartY,
      head: [['Product', 'Qty', 'Rate', 'GST%', 'Subtotal', 'GST Amt', 'Total']],
      body: rows,
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [26, 115, 232], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [248, 248, 248] },
      columnStyles: {
        2: { halign: 'right' },
        4: { halign: 'right' },
        5: { halign: 'right' },
        6: { halign: 'right' },
      },
    });

    const finalY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : tableStartY + 30) + 10;

    // Totals
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Subtotal:', 140, finalY);
    doc.text(formatCurrency(bill.subtotal), 196, finalY, { align: 'right' });

    doc.text('Total GST:', 140, finalY + 7);
    doc.text(formatCurrency(bill.totalGst), 196, finalY + 7, { align: 'right' });

    doc.setLineWidth(0.3);
    doc.line(140, finalY + 10, 196, finalY + 10);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('Grand Total:', 140, finalY + 17);
    doc.text(formatCurrency(bill.grandTotal), 196, finalY + 17, { align: 'right' });

    // Footer
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text('Thank you for your business.', 14, 285);

    doc.save(`${bill.billNumber}.pdf`);
  } catch (err) {
    console.error('PDF generation failed:', err);
    alert('Could not generate PDF. Please try again.');
  }
}
