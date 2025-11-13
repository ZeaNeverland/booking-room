import { Report } from '../types';
import { PDFDocument } from 'pdf-lib';
import { saveAs } from 'file-saver';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType } from 'docx';
import { Workbook } from 'exceljs';

// Helper function to format date
const formatDate = (dateString: string): string => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
};

// Export as PDF
export const exportReportToPDF = async (report: Report): Promise<void> => {
    try {
        const pdfDoc = await PDFDocument.create();
        let page = pdfDoc.addPage(); // Change to let for reassignment

        // Get report data
        const reportData = getPreviewData(report.type);

        // Add title
        const fontSize = 24;
        const textHeight = fontSize * 1.2;
        let yPosition = 700;

        page.drawText(report.title, {
            x: 50,
            y: yPosition,
            size: fontSize,
        });

        yPosition -= textHeight + 20;

        // Add report details
        page.drawText(`Type: ${report.type.charAt(0).toUpperCase() + report.type.slice(1)}`, {
            x: 50,
            y: yPosition,
            size: 14,
        });

        yPosition -= textHeight;

        page.drawText(`Date Range: ${formatDate(report.dateRange.start)} to ${formatDate(report.dateRange.end)}`, {
            x: 50,
            y: yPosition,
            size: 14,
        });

        yPosition -= textHeight;

        page.drawText(`Generated: ${formatDate(report.generatedAt)}`, {
            x: 50,
            y: yPosition,
            size: 14,
        });

        yPosition -= textHeight + 30;

        // Add report data
        Object.entries(reportData).forEach(([key, value]) => {
            if (yPosition < 100) {
                // Create new page if needed
                const newPage = pdfDoc.addPage();
                yPosition = 700;
                page = newPage; // Update page reference
            }

            // Format key
            const formattedKey = key.replace(/([A-Z])/g, ' $1').trim();
            page.drawText(`${formattedKey}:`, {
                x: 50,
                y: yPosition,
                size: 16,
            });

            yPosition -= textHeight;

            if (typeof value === 'object' && value !== null) {
                Object.entries(value as Record<string, unknown>).forEach(([subKey, subValue]) => {
                    if (yPosition < 100) {
                        const newPage = pdfDoc.addPage();
                        yPosition = 700;
                        page = newPage; // Update page reference
                    }

                    page.drawText(`${subKey}: ${String(subValue)}`, {
                        x: 70,
                        y: yPosition,
                        size: 12,
                    });

                    yPosition -= textHeight - 4;
                });
            } else {
                page.drawText(String(value), {
                    x: 70,
                    y: yPosition,
                    size: 12,
                });

                yPosition -= textHeight;
            }

            yPosition -= 10;
        });

        // Serialize the PDF document to bytes
        const pdfBytes = await pdfDoc.save();

        // Trigger download
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        saveAs(blob, `${report.title.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
    } catch (error) {
        console.error('Error exporting to PDF:', error);
        throw error;
    }
};

// Export as Word (.docx)
export const exportReportToWord = async (report: Report): Promise<void> => {
    try {
        // Get report data
        const reportData = getPreviewData(report.type);

        // Create document with all content in one section
        const sections = [{
            properties: {},
            children: [
                new Paragraph({
                    text: report.title,
                    heading: "Heading1",
                    spacing: { after: 200 }
                }),
                new Paragraph({
                    text: `Type: ${report.type.charAt(0).toUpperCase() + report.type.slice(1)}`,
                    spacing: { after: 100 }
                }),
                new Paragraph({
                    text: `Date Range: ${formatDate(report.dateRange.start)} to ${formatDate(report.dateRange.end)}`,
                    spacing: { after: 100 }
                }),
                new Paragraph({
                    text: `Generated: ${formatDate(report.generatedAt)}`,
                    spacing: { after: 200 }
                }),
                new Paragraph({
                    text: "Report Data",
                    heading: "Heading2",
                    spacing: { after: 150 }
                })
            ] as (Paragraph | Table)[]
        }];

        // Add report data to children array
        Object.entries(reportData).forEach(([key, value]) => {
            const formattedKey = key.replace(/([A-Z])/g, ' $1').trim();

            // Add main data point
            sections[0].children.push(
                new Paragraph({
                    children: [
                        new TextRun({
                            text: `${formattedKey}: `,
                            bold: true
                        })
                    ],
                    spacing: { after: 50 }
                })
            );

            if (typeof value === 'object' && value !== null) {
                // Create table for object data
                const rows = [];
                Object.entries(value as Record<string, unknown>).forEach(([subKey, subValue]) => {
                    rows.push(
                        new TableRow({
                            children: [
                                new TableCell({
                                    children: [new Paragraph(subKey)],
                                    width: { size: 30, type: WidthType.PERCENTAGE }
                                }),
                                new TableCell({
                                    children: [new Paragraph(String(subValue))],
                                    width: { size: 70, type: WidthType.PERCENTAGE }
                                })
                            ]
                        })
                    );
                });

                const table = new Table({
                    rows: rows,
                    width: {
                        size: 100,
                        type: WidthType.PERCENTAGE
                    }
                });

                sections[0].children.push(table);
            } else {
                // Add simple value
                sections[0].children.push(
                    new Paragraph({
                        text: String(value),
                        spacing: { after: 100 }
                    })
                );
            }
        });

        const doc = new Document({
            sections: sections
        });

        // Generate and download using static method
        const blob = await Packer.toBlob(doc);
        saveAs(blob, `${report.title.replace(/[^a-zA-Z0-9]/g, '_')}.docx`);
    } catch (error) {
        console.error('Error exporting to Word:', error);
        throw error;
    }
};

// Export as Excel (.xlsx)
export const exportReportToExcel = async (report: Report): Promise<void> => {
    try {
        // Create workbook and worksheet
        const workbook = new Workbook();
        const worksheet = workbook.addWorksheet('Report');

        // Set column widths
        worksheet.columns = [
            { width: 30 },
            { width: 50 }
        ];

        // Add title row
        const titleRow = worksheet.addRow([report.title]);
        titleRow.font = { size: 16, bold: true };
        worksheet.addRow([]);

        // Add report info
        worksheet.addRow(['Type', report.type.charAt(0).toUpperCase() + report.type.slice(1)]);
        worksheet.addRow(['Date Range', `${formatDate(report.dateRange.start)} to ${formatDate(report.dateRange.end)}`]);
        worksheet.addRow(['Generated', formatDate(report.generatedAt)]);
        worksheet.addRow([]);

        // Add report data
        const reportData = getPreviewData(report.type);

        Object.entries(reportData).forEach(([key, value]) => {
            const formattedKey = key.replace(/([A-Z])/g, ' $1').trim();

            if (typeof value === 'object' && value !== null) {
                // Add category header
                const categoryRow = worksheet.addRow([formattedKey]);
                categoryRow.font = { bold: true };

                // Add sub-items
                Object.entries(value as Record<string, unknown>).forEach(([subKey, subValue]) => {
                    worksheet.addRow([subKey, String(subValue)]);
                });
            } else {
                worksheet.addRow([formattedKey, String(value)]);
            }

            worksheet.addRow([]);
        });

        // Generate and download
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        saveAs(blob, `${report.title.replace(/[^a-zA-Z0-9]/g, '_')}.xlsx`);
    } catch (error) {
        console.error('Error exporting to Excel:', error);
        throw error;
    }
};

// Helper function to get preview data (copy from ReportGeneration component)
const getPreviewData = (type: "booking" | "revenue" | "customer" | "activity" | "daily" | "weekly" | "monthly" | "yearly" | "custom") => {
    switch (type) {
        case "booking":
            return {
                totalBookings: 42,
                approvedBookings: 35,
                cancelledBookings: 5,
                pendingBookings: 2,
                mostBookedService: "Haircut",
                averageBookingValue: "$45"
            };
        case "revenue":
            return {
                totalRevenue: "$3,450",
                averageDailyRevenue: "$115",
                highestRevenueDay: "2023-05-27 ($210)",
                lowestRevenueDay: "2023-05-23 ($65)",
                revenueByService: {
                    "Haircut": "$1,200",
                    "Hair Coloring": "$980",
                    "Beard Trim": "$570",
                    "Facial": "$700"
                }
            };
        case "customer":
            return {
                totalCustomers: 38,
                newCustomers: 12,
                returningCustomers: 26,
                topCustomer: "John Doe (5 visits)",
                customerRetentionRate: "68%"
            };
        case "activity":
            return {
                peakHours: "10:00 - 14:00",
                busiestDay: "Friday",
                averageAppointmentsPerDay: 8.4,
                cancellationRate: "12%",
                noShowRate: "5%"
            };
        case "daily":
            return {
                bookingsToday: 12,
                revenueToday: "$540",
                staffOnDuty: 3,
                pendingRequests: 2
            };
        case "weekly":
            return {
                totalBookings: 68,
                totalRevenue: "$3,060",
                busiestDay: "Friday (18 bookings)",
                servicesRendered: 68
            };
        case "monthly":
            return {
                totalBookings: 284,
                totalRevenue: "$12,780",
                averageDailyBookings: 9.5,
                topService: "Haircut (85 bookings)"
            };
        case "yearly":
            return {
                totalBookings: 3245,
                totalRevenue: "$142,980",
                averageMonthlyBookings: 270,
                topService: "Haircut (980 bookings)"
            };
        case "custom":
            return {
                period: "Custom Range",
                totalRecords: 0,
                summary: "Data will be populated based on selected date range"
            };
        default:
            return {};
    }
};